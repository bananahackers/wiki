// /app-test.webapp and /app-test-start.webapp: the phone test (/app-test/) as an app, one with
// launch_path and one with start_url.
import { appManifest, manifestResponse } from '../lib/app-manifest.mjs';

export const GET = () => manifestResponse(appManifest(import.meta.env.BASE_URL, { name: 'BH app test (launch_path)', launch: '/app-test/' }));
