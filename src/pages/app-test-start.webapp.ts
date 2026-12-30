import { appManifest, manifestResponse } from '../lib/app-manifest.mjs';

export const GET = () => manifestResponse(appManifest(import.meta.env.BASE_URL, { name: 'BH app test (start_url)', launch: '/app-test/', start: true }));
