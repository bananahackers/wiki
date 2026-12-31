// /app/bananahackers-wiki.zip: the KaiOS app package (src/lib/app-package.mjs), pointing at this
// build's site address.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { appPackage } from '../../lib/app-package.mjs';

export function GET({ site }) {
  const icons = { 56: readFileSync(resolve('public/app-56.png')), 112: readFileSync(resolve('public/app-112.png')) };
  const where = new URL(import.meta.env.BASE_URL, site ?? 'https://wiki.bananahackers.net/');
  return new Response(appPackage({ site: where, icons }), { headers: { 'Content-Type': 'application/zip' } });
}
