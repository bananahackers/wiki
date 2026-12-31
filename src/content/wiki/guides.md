---
title: Customization
published: true
date: "2025-04-27T17:32:02.944Z"
dateCreated: "2024-10-30T15:54:41.546Z"
authors:
  - "Bùi Minh Đức"
tags: []
locale: en
wikijs:
  id: 148
  path: guides
---

> \* indicates that the operation is dangerous and may render your phone unbootable if done incorrectly. Proceed with caution.
{.is-warning}

- [Block KaiAds and/or unwanted content\*](/guides/adblock)

  Per [KaiStore Submission Guideline](https://developer.kaiostech.com/docs/distribution/submission-guideline/), apps distributed through KaiStore (apart from those of major companies) are required to have KaiAds, a service of in-app advertisement. Despite user feedback, KaiAds are intrusive, and its content is, more often than not, disturbing. *Developers seeking to add KaiAds to their apps should take a look at tbrrss's [blog post on KaiOS app monetisation](https://kaios.dev/2023/02/kaios-app-monetization/).*

  *Blocking domains through the `hosts` file requires a debug-enabled phone with rooted ADB shell.*

- [Connect to a proxy server](https://github.com/bmndc/nokia-leo/wiki/Connecting-to-a-proxy-server)

  Route the network traffic on your phone through another device, so that you can use it in an internal network, use a VPN, or monitor the network traffic through the phone.

  *Requires a debug-enabled phone with rooted ADB shell.*

- [Expanding RAM with swapfile\*](/guides/swapfile)

  Replace the compressed zRAM in memory with swapfile on internal storage to increase the space for more processes.

  *Requires a debug-enabled phone with rooted ADB shell.*

- [Removing pre-installed apps](/guides/removing-preinstalled-apps)

  KaiOS and device manufacturers include sponsored games and apps (i.e. Gameloft) within the operating system to offset the manufacturing cost, or to make more revenues out of budget phones. Oftentimes they are distracting and take space, and you don't want them. *Requires a debug-enabled phone.*

- [Special boot modes](/guides/boot)

  In cases where KaiOS corrupts and fails to start, or you want to edit some system files, there are a number of *special* environments your phone can boot into, so that you can recover it from being a paperweight.

- [Update the root certificates](/guides/update-root-certificates)

  KaiOS 2.5 still uses the root certificate list from 2016, so many sites fail with `SEC_ERROR_UNKNOWN_ISSUER`, while CAs that browsers have since dropped are still trusted. Bring the list up to date with Mozilla's current one, without touching the system partition.

  *Requires a debug-enabled phone with rooted ADB shell.*

*Can't find what you need here? You may want to go to the legacy [Customizations](/Customizations) page.*
