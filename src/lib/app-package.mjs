// The KaiOS 2.5 packaged app: opens the online wiki in app mode. KaiOS refuses to install hosted
// apps from websites (INSTALL_FROM_DENIED: only its own store may), so readers sideload this
// instead: OmniSD, or WebIDE with application.zip unpacked. A plain app that goes to the wiki address
// keeps the softkeys and leaves on Back from the first page; a privileged app with a mozbrowser
// frame was tried and did not do that.
// Packaged apps may not run inline scripts (CSP), so the script is a file.
import { zip } from './zip.mjs';

const ID = 'bananahackers-wiki';
const NOTE_OFFLINE = 'The wiki could not be loaded. Check the connection, then open the app again.';

export function appPackage({ site, icons }) {
  const url = new URL('?app=1', site).href;
  const manifest = {
    version: '1.0.0',
    name: 'BananaHackers Wiki',
    description: 'Guides and resources to modify your KaiOS devices',
    type: 'web',
    launch_path: '/index.html',
    icons: { 56: '/icons/56.png', 112: '/icons/112.png' },
    developer: { name: 'BananaHackers', url: 'https://bananahackers.net' },
    default_locale: 'en',
  };
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>BananaHackers Wiki</title><link rel="stylesheet" href="app.css"></head>
<body><p id="note">Opening the wiki…</p><script src="app.js"></script></body>
</html>
`;
  const css = `html,body{margin:0;height:100%;background:#fff;color:#33362f;font:15px/1.4 sans-serif}
#note{margin:0;padding:12px}
`;
  const js = `(function(){if(navigator.onLine===false){document.getElementById('note').textContent=${JSON.stringify(NOTE_OFFLINE)};return}location.replace(${JSON.stringify(url)})})();
`;
  const app = zip([
    ['manifest.webapp', JSON.stringify(manifest, null, 2)],
    ['index.html', html],
    ['app.css', css],
    ['app.js', js],
    ['icons/56.png', icons[56]],
    ['icons/112.png', icons[112]],
  ]);
  // OmniSD: a zip with application.zip and metadata.json.
  return zip([
    ['metadata.json', JSON.stringify({ version: 1, manifestURL: `app://${ID}/manifest.webapp` })],
    ['application.zip', app],
  ]);
}
