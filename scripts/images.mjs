// After `astro build`: smaller copies of the pictures in the pages, so phones don't decode photos
// of 4000 px (KaiOS phones have 256-512 MB). For every <img> in a page's text that shows a local
// JPEG, PNG or WebP:
//   - copies 480, 960 and 1600 px wide (never wider than the original) go to dist/_img/, and the
//     <img> gets srcset/sizes, so a phone loads 480 px and a computer screen 960 or 1600 px;
//   - width/height of the original are added (unless the page sets a size), so it keeps its size
//     and the page doesn't jump while it loads;
//   - a picture bigger than a phone screen that isn't a link already is wrapped in
//     <a class="img-view" href="original">, which opens the image viewer (src/scripts/viewer.mjs,
//     src/lib/app-ui.js) or, without scripts, the original file.
// Gecko 48 can't show WebP, so WebP pictures are copied as JPEG (PNG if they have transparency),
// including one at full size for the link. JPEGs are turned upright (EXIF), which Gecko 48 doesn't
// do. GIFs are left alone (they may be animated). Copies are cached in node_modules/.cache.
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const cache = join(root, 'node_modules/.cache/bh-images');
const base = new URL(process.env.SITE_URL || 'https://wiki.bananahackers.net/').pathname.replace(/\/?$/, '/');
const WIDTHS = [480, 960, 1600];
const SIZES = '(max-width: 760px) 100vw, 704px'; // .page is 44rem wide
const VIEW_FROM = 480; // pictures bigger than this (either way) get the viewer link
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const NAMED = { quot: '"', apos: "'", lt: '<', gt: '>', amp: '&', nbsp: '\u00a0' };
const unesc = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
  e[0] !== '#' ? NAMED[e.toLowerCase()] ?? m : String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)));

/** One picture, once per build: { w, h, src, srcset, full } or null if it is left as it is. */
const done = new Map();
function picture(url) {
  if (!done.has(url)) done.set(url, make(url).catch((e) => { console.warn(`images: ${url}: ${e.message}`); return null; }));
  return done.get(url);
}
async function make(url) {
  const rel = decodeURIComponent(url.slice(base.length));
  const file = join(dist, rel);
  const ext = (rel.match(/\.([a-z]+)$/i)?.[1] ?? '').toLowerCase();
  if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext) || !existsSync(file)) return null;
  const data = readFileSync(file);
  const meta = await sharp(data).metadata();
  const turned = (meta.orientation ?? 1) >= 5;
  const w = turned ? meta.height : meta.width, h = turned ? meta.width : meta.height;
  const out = ext === 'webp' ? (meta.hasAlpha ? 'png' : 'jpg') : ext;
  const asIs = ext !== 'webp' && !(meta.orientation > 1); // the original can be shown as it is
  const hash = createHash('sha1').update(data).digest('hex').slice(0, 12);
  const stem = rel.replace(/\.[a-z]+$/i, '') + (out === ext ? '' : '-' + ext); // foo.webp -> foo-webp-480.jpg
  const copy = async (n) => {
    if (n === w && asIs) return url;
    const name = `_img/${stem}-${n}.${out}`;
    const cached = join(cache, `${hash}-${n}.${out}`);
    if (!existsSync(cached)) {
      mkdirSync(cache, { recursive: true });
      const img = sharp(data).rotate().resize({ width: n, withoutEnlargement: true });
      writeFileSync(cached, await (out === 'png' ? img.png({ compressionLevel: 9, adaptiveFiltering: true }) : img.jpeg({ quality: 82, mozjpeg: true })).toBuffer());
    }
    mkdirSync(dirname(join(dist, name)), { recursive: true });
    copyFileSync(cached, join(dist, name));
    return base + name.split('/').map(encodeURIComponent).join('/');
  };
  // srcset: the smaller copies, and the full size when it isn't much bigger than the largest copy.
  const widths = WIDTHS.filter((n) => n < w);
  if (w <= WIDTHS[WIDTHS.length - 1]) widths.push(w);
  const set = [];
  for (const n of widths) set.push([await copy(n), n]);
  const full = asIs ? url : set.find(([, n]) => n === w)?.[0] ?? (await copy(w));
  if (set.length === 1) return { w, h, src: set[0][0], srcset: '', full };
  const fallback = set.find(([, n]) => n >= 960) ?? set[set.length - 1];
  return { w, h, src: fallback[0], srcset: set.map(([u, n]) => `${u} ${n}w`).join(', '), full };
}

const ATTR = /\s([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;
let pages = 0, pictures = 0, links = 0;
for (const f of walk(dist).filter((f) => f.endsWith('.html') && !relative(dist, f).startsWith('_img'))) {
  const html = readFileSync(f, 'utf8');
  const start = html.indexOf('class="page-body"');
  if (start < 0) continue;
  const tags = [...html.slice(start).matchAll(/<img\b[^>]*>/gi)];
  if (!tags.length) continue;
  let out = html.slice(0, start), at = start;
  for (const m of tags) {
    const pos = start + m.index;
    out += html.slice(at, pos);
    at = pos + m[0].length;
    const attrs = new Map([...m[0].slice(4, -1).replace(/\/$/, '').matchAll(ATTR)].map(([, k, v]) => [k.toLowerCase(), v === undefined ? '' : unesc(v.replace(/^["']|["']$/g, ''))]));
    const src = attrs.get('src') ?? '';
    const p = src.startsWith(base) && !attrs.has('srcset') ? await picture(src.replace(/[?#].*$/, '')) : null;
    if (!p) { out += m[0]; continue; }
    pictures++;
    attrs.set('src', p.src); // a copy if the original can't be shown as it is (WebP, EXIF-turned)
    if (p.srcset) {
      attrs.set('srcset', p.srcset);
      attrs.set('sizes', SIZES);
    }
    const style = attrs.get('style') ?? '';
    if (!attrs.has('width') && !attrs.has('height') && !/(^|;)\s*(width|height)\s*:/i.test(style)) {
      attrs.set('width', String(p.w));
      attrs.set('height', String(p.h));
    }
    attrs.set('loading', 'lazy');
    attrs.set('decoding', 'async');
    const tag = '<img' + [...attrs].map(([k, v]) => (v === '' && k !== 'alt' ? ` ${k}` : ` ${k}="${esc(v)}"`)).join('') + '>';
    // Inside a link already (e.g. a video thumbnail): the link stays what it is.
    const before = out.slice(Math.max(0, out.length - 4000));
    const inLink = before.lastIndexOf('<a ') > before.lastIndexOf('</a>');
    if (!inLink && (p.w > VIEW_FROM || p.h > VIEW_FROM)) {
      out += `<a class="img-view" href="${esc(p.full)}" data-size="${p.w}x${p.h}">${tag}</a>`;
      links++;
    } else out += tag;
  }
  writeFileSync(f, out + html.slice(at));
  pages++;
}
const made = (existsSync(join(dist, '_img')) ? walk(join(dist, '_img')) : []).length;
console.log(`images: ${pictures} pictures on ${pages} pages, ${made} smaller copies, ${links} viewer links.`);
