// KaiOS 2.5 packaged apps that open the online wiki in app mode. KaiOS refuses to install hosted
// apps from websites (INSTALL_FROM_DENIED: only its own store may), so readers sideload one of
// these instead: OmniSD, WebIDE or the BananaHackers Store. Two variants while the phone test
// decides between them:
//   frame  privileged app showing the wiki in a <iframe mozbrowser>, so the app keeps the softkeys
//   open   plain app that navigates to the wiki; does KaiOS keep it in the app or open the browser?
// Packaged apps may not run inline scripts (CSP), so the script is a file.
import { zip } from './zip.mjs';

const NOTE_OFFLINE = 'The wiki could not be loaded. Check the connection, then open the app again.';

export function appPackage(variant, { site, icons }) {
  const frame = variant === 'frame';
  const id = frame ? 'bananahackers-wiki' : 'bananahackers-wiki-open';
  const url = new URL(frame ? '?app=frame' : '?app=1', site).href;
  const manifest = {
    version: '1.0.0',
    name: frame ? 'BananaHackers Wiki' : 'BananaHackers Wiki (open)',
    description: 'Guides and resources to modify your KaiOS devices',
    type: frame ? 'privileged' : 'web',
    launch_path: '/index.html',
    icons: { 56: '/icons/56.png', 112: '/icons/112.png' },
    developer: { name: 'BananaHackers', url: 'https://bananahackers.net' },
    default_locale: 'en',
    ...(frame ? { permissions: { browser: {} } } : {}),
  };
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>BananaHackers Wiki</title><link rel="stylesheet" href="app.css"></head>
<body><p id="note">Opening the wiki…</p>${frame ? `<iframe id="wiki" mozbrowser src="${url}"></iframe>` : ''}<script src="app.js"></script></body>
</html>
`;
  const css = `html,body{margin:0;height:100%;background:#fff;color:#33362f;font:15px/1.4 sans-serif}
#note{margin:0;padding:12px}
iframe{position:fixed;top:0;left:0;width:100%;height:100%;border:0;background:#fff;visibility:hidden}
`;
  // frame: hide the note once the wiki has loaded, show it on errors; links the wiki opens in a new
  // window go to the browser. Back: app mode calls window.close(), which arrives here as
  // mozbrowserclose; go back in the frame, or close the app on the first page.
  const js = frame
    ? `(function(){var f=document.getElementById('wiki'),note=document.getElementById('note');
function say(t){note.textContent=t;f.style.visibility=t?'hidden':'visible'}
f.addEventListener('mozbrowserloadend',function(){say('')});
f.addEventListener('mozbrowsererror',function(){say(${JSON.stringify(NOTE_OFFLINE)})});
f.addEventListener('mozbrowseropenwindow',function(e){try{new MozActivity({name:'view',data:{type:'url',url:e.detail.url}})}catch(x){}});
f.addEventListener('mozbrowserclose',function(){var r=f.getCanGoBack();r.onsuccess=function(){if(r.result)f.goBack();else window.close()};r.onerror=function(){window.close()}});
function focus(){f.focus()}
f.addEventListener('mozbrowserloadstart',focus);window.addEventListener('focus',focus);focus()})();
`
    : `(function(){if(navigator.onLine===false){document.getElementById('note').textContent=${JSON.stringify(NOTE_OFFLINE)};return}location.replace(${JSON.stringify(url)})})();
`;
  const app = zip([
    ['manifest.webapp', JSON.stringify(manifest, null, 2)],
    ['index.html', html],
    ['app.css', css],
    ['app.js', js],
    ['icons/56.png', icons[56]],
    ['icons/112.png', icons[112]],
  ]);
  // OmniSD: a zip with application.zip and metadata.json. WebIDE and the BananaHackers Store take
  // the same file.
  return zip([
    ['metadata.json', JSON.stringify({ version: 1, manifestURL: `app://${id}/manifest.webapp` })],
    ['application.zip', app],
  ]);
}
