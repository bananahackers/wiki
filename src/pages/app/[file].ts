// /app/bananahackers-wiki.zip and /app/bananahackers-wiki-open.zip: the KaiOS app packages
// (src/lib/app-package.mjs), pointing at this build's site address.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { appPackage } from '../../lib/app-package.mjs';

const FILES = { 'bananahackers-wiki.zip': 'frame', 'bananahackers-wiki-open.zip': 'open' };

export function getStaticPaths() {
  return Object.keys(FILES).map((file) => ({ params: { file } }));
}

export function GET({ params, site }) {
  const icons = { 56: readFileSync(resolve('public/app-56.png')), 112: readFileSync(resolve('public/app-112.png')) };
  const where = new URL(import.meta.env.BASE_URL, site ?? 'https://wiki.bananahackers.net/');
  return new Response(appPackage(FILES[params.file], { site: where, icons }), { headers: { 'Content-Type': 'application/zip' } });
}
