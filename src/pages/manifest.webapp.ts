// /manifest.webapp: installs the wiki as a KaiOS hosted app, which starts in app mode (?app=1).
import { appManifest, manifestResponse } from '../lib/app-manifest.mjs';

// Installable from the site itself (and the final domain, so a test-site build can be tried there).
const from = [...new Set([new URL(import.meta.env.SITE).origin, 'https://wiki.bananahackers.net'])];

export const GET = () => manifestResponse(appManifest(import.meta.env.BASE_URL, { launch: '/?app=1', from }));
