// Sidebar navigation, converted from the Wiki.js navigation.json.
// kind: 'link' | 'header' | 'divider'. External links get `external: true` (opens in a new tab
// when `newTab` is set; only those get the external-link arrow, as on Wiki.js). Internal targets are
// canonical URLs; [...slug].astro fails the build if one is not a published page (except
// `generated` ones, which are built pages such as /tags/ and /authors/).
// The Wiki.js "Contributing to the Wiki" section was restricted to editors; it is public now and
// points to the GitHub workflow (CONTRIBUTING.md). Announcements (migration-progress) was removed.
export const nav = [
  { kind: 'link', label: 'Home', href: '/' },
  { kind: 'link', label: 'Devices', href: 'https://bananahackers.notion.site/devices', external: true, newTab: true },
  { kind: 'link', label: 'Backup', href: '/backup/' },
  { kind: 'link', label: 'Sideloading and debugging', href: '/sideloading/' },
  { kind: 'link', label: 'Developer resources', href: '/development/' },
  { kind: 'link', label: 'Customization', href: '/guides/' },
  { kind: 'link', label: 'Tags', href: '/tags/', generated: true }, // built page, not a wiki page
  { kind: 'header', label: 'Contributing to the Wiki' },
  { kind: 'link', label: 'How to contribute', href: '/#_contributing_to_the_wiki' },
  { kind: 'link', label: 'Source on GitHub', href: 'https://github.com/bananahackers/wiki/', external: true },
  { kind: 'link', label: 'Authors', href: '/authors/', generated: true }, // built page, not a wiki page
  { kind: 'header', label: 'External links' },
  { kind: 'link', label: 'W2D KaiOS Jailbreak', href: 'https://w2d.js.org', external: true, newTab: true },
  { kind: 'link', label: 'Hotspot for JioPhones', href: 'https://bmndc.github.io/nokia-leo/w2d#hotspot-for-jiophones', external: true },
  { kind: 'divider' },
  { kind: 'link', label: 'Donate to BananaHackers', href: '/#_donate_to_the_bananahackers_team' },
  { kind: 'link', label: 'Accessibility', href: '/#_accessibility' },
  { kind: 'link', label: 'Privacy policy', href: '/#_privacy' },
  { kind: 'link', label: 'Credits and Targets', href: '/credits/' },
  { kind: 'link', label: 'Cerchi la versione italiana?', href: 'https://sites.google.com/view/kaiositalia', external: true, lang: 'it' },
];
