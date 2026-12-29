// The wiki's tags. Pages may only use these (checked by the content schema in
// src/content.config.ts). Folders already give each page its topic; tags cover what cuts across
// folders: what a guide needs or changes, and which chipset, phone or KaiOS version it is for.
// `about` is shown on the tag's page and is also the rule for when a page gets the tag.
// Index, archive, template, glossary and unpublished pages get no tags.
// To add a tag, add it here (and say why in the pull request).
export const tagGroups = [
  {
    group: 'Before you start',
    tags: [
      { tag: 'needs-root', about: 'Guides with a step that requires root access.' },
      { tag: 'modifies-system', about: 'Guides that change the /system partition: this can stop OTA updates, is not undone by a factory reset, and is at your own risk.' },
    ],
  },
  {
    group: 'Methods',
    tags: [
      { tag: 'jailbreak', about: 'Pages about jailbreaking, or about a jailbreak method.' },
      { tag: 'edl', about: 'Pages that use EDL (Emergency Download) mode or EDL tools.' },
      { tag: 'partition', about: 'Pages that read, write, back up or explain phone partitions.' },
      { tag: 'snippet', about: 'Pages that are mainly a reusable code snippet.' },
    ],
  },
  {
    group: 'Chipsets',
    tags: [
      { tag: 'qualcomm', about: 'Specific to phones with a Qualcomm chipset.' },
      { tag: 'mediatek', about: 'Specific to phones with a MediaTek chipset.' },
      { tag: 'spreadtrum', about: 'Specific to phones with a Spreadtrum (Unisoc) chipset.' },
    ],
  },
  {
    group: 'Brands',
    tags: [
      { tag: 'nokia', about: 'Specific to Nokia (HMD) phones.' },
      { tag: 'tcl', about: 'Specific to TCL and Alcatel phones.' },
      { tag: 'jio', about: 'Specific to JioPhones.' },
    ],
  },
  {
    group: 'Phones',
    tags: [
      { tag: 'nokia-8110', about: 'About the Nokia 8110 4G, or tested on it.' },
      { tag: 'nokia-800-tough', about: 'About the Nokia 800 Tough, or tested on it.' },
      { tag: 'nokia-2720', about: 'About the Nokia 2720 Flip, or tested on it.' },
      { tag: 'nokia-6300', about: 'About the Nokia 6300 4G, or tested on it.' },
      { tag: 'nokia-2780', about: 'About the Nokia 2780 Flip, or tested on it.' },
    ],
  },
  {
    group: 'KaiOS versions',
    tags: [
      { tag: 'kaios-3', about: 'Applies to or targets KaiOS 3.x.' },
    ],
  },
];

export const tags = tagGroups.flatMap((g) => g.tags);
export const tagNames = tags.map((t) => t.tag);
