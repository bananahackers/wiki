// Prefix a root-relative path with the site's base path (import.meta.env.BASE_URL in Astro
// components), so the site also works under a path such as https://bananahackers.github.io/wiki/.
// External URLs and #anchors are returned unchanged.
export const withBase = (base, path) => (path.startsWith('/') ? base.replace(/\/+$/, '') + path : path);
