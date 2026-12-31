// KaiOS 2.5 app manifests (manifest.webapp). Paths are absolute from the origin, so they include
// the base path (/wiki/ on the test site). No "cursor": with it the D-pad moves a pointer again.
// installs_allowed_from: the sites that may install the app with navigator.mozApps.install(). Without
// it KaiOS 2.5 refuses with INSTALL_FROM_DENIED (Firefox OS allowed any site).
export function appManifest(base, { name = 'BananaHackers Wiki', launch, start = false, from = ['*'] } = {}) {
  const at = (p) => base.replace(/\/+$/, '') + p;
  const m = {
    version: '1.0.0',
    name,
    description: 'Guides and resources to modify your KaiOS devices',
    type: 'web',
    icons: { 56: at('/app-56.png'), 112: at('/app-112.png') },
    developer: { name: 'BananaHackers', url: 'https://bananahackers.net' },
    default_locale: 'en',
    installs_allowed_from: from,
  };
  // KaiOS documents launch_path; the wiki's your-first-app page says start_url. The phone test
  // installs one of each to find out.
  if (start) m.start_url = at(launch);
  else m.launch_path = at(launch);
  return m;
}
export const manifestResponse = (m) => new Response(JSON.stringify(m, null, 2), { headers: { 'Content-Type': 'application/x-web-app-manifest+json' } });
