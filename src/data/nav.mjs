// Links below the page tree (the tree itself comes from src/lib/tree.mjs).
// External links get `external: true` and an arrow (`newTab` opens them in a new tab). Internal
// targets are canonical URLs; [...slug].astro fails the build if one is not a published page
// (except `generated` ones, which are built pages such as /authors/).
// The Wiki.js "Contributing to the Wiki" section was restricted to editors; it is public now and
// points to the GitHub workflow (CONTRIBUTING.md).
export const nav = [
  { label: 'How to contribute', href: '/#_contributing_to_the_wiki' },
  { label: 'Authors', href: '/authors/', generated: true }, // built page, not a wiki page
  { label: 'Map of the wiki', href: '/map/', generated: true },
  { label: 'Credits and Targets', href: '/credits/' },
  { label: 'Donate to BananaHackers', href: '/#_donate_to_the_bananahackers_team' },
  { label: 'Accessibility', href: '/#_accessibility' },
  { label: 'Privacy policy', href: '/#_privacy' },
  { label: 'W2D KaiOS Jailbreak', href: 'https://w2d.js.org', external: true, newTab: true },
  { label: 'Hotspot for JioPhones', href: 'https://bmndc.github.io/nokia-leo/w2d#hotspot-for-jiophones', external: true },
  { label: 'Cerchi la versione italiana?', href: 'https://sites.google.com/view/kaiositalia', external: true, lang: 'it' },
];
