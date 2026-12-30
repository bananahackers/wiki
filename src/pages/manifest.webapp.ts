// /manifest.webapp: installs the wiki as a KaiOS hosted app, which starts in app mode (?app=1).
import { appManifest, manifestResponse } from '../lib/app-manifest.mjs';

export const GET = () => manifestResponse(appManifest(import.meta.env.BASE_URL, { launch: '/?app=1' }));
