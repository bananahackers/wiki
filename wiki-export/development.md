---
title: Developer resources
published: true
date: "2024-12-08T07:21:27.715Z"
dateCreated: "2020-10-29T22:31:51.524Z"
authors:
  - Farooq Karimi Zadeh
  - "Bùi Minh Đức"
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 3
  path: development
  hash: "174b9c8775e1d0e41a622adb49b1b1d043e97551"
---

*There should be some banners here that encourage you to [join our Discord server](https://discord.gg/rQ93zEu) or [bridged Matrix space](https://matrix.to/#/#bananahackers:mozilla.org) for discussion, but we haven't got around to make those yet.*

KaiOS 1: Gecko 36, KaiOS 2.5: Gecko 48.0a1, KaiOS 3: Gecko 84, KaiOS 4: Gecko 123

> Before developing, if you're looking to testing applications on your KaiOS device, [please make sure that it supports sideloading and debugging](/devices). Just don't want you to deal with the hassle of testing through KaiStore's Submission Portal.
{.is-info}

## Getting started on KaiOS development

- KaiOS Technologies' [Official documentation portal](https://developer.kaiostech.com)
- KaiOS Technologies' [List of recommended resources for developing KaiOS apps](https://www.kaiostech.com/learn-to-develop-for-the-kaios-operating-system-with-these-resources)
- [W3schools.com](https://w3schools.com) for learning to code HTML5, CSS and JavaScript and make KaiOS apps
- [YOUR FIRST APP, a little tutorial on how a KaiOS application works](https://sites.google.com/view/bananahackers/development/your-first-app) on BananaHackers website
   - A summary of this page has been archived in the Wiki: [YOUR FIRST APP](/development/your-first-app)
- farooqkz's [A not so brief introduction to KaiOS and app development for it](https://blog.bananahackers.net/farooqkz/a-not-so-brief-introduction-to-kaios-and-app-development-for-it) on BananaHackers Blog
- [KaiOS Game Development Tutorials – Complete Guide](https://gamedevacademy.org/kaios-game-development-tutorials)
- u/tbrrss's [KaiOS development blog](https://kaios.dev)
- Huzaifa Arif's [KaiOS: Everything you need to know!](https://medium.com/proximity-labs/kaios-everything-you-need-to-know-383bd0c3d081) on Proximity Labs/Medium
- Nolan Lawson's [The joy and challenge of developing for KaiOS](https://nolanlawson.com/2019/09/22/the-joy-and-challenge-of-developing-for-kaios)

## API documentations

- [List of B2G device APIs](https://contest-server.cs.uchicago.edu/ref/JavaScript/developer.mozilla.org/en-US/docs/Archive/B2G_OS/API.html)
   - A summary of this page has been archived in the Wiki: [Device APIs](/development/device-api)
- [Can I Use utility](https://caniuse.com) to check API compatibility with v2.5 (Gecko 48.0a1) or v3 (Gecko 84)
- [KaiAds SDK implementing instructions](https://www.kaiads.com/publishers/sdk.html)

**Snippets**
- Interacting with files on device storage: [delete a file](device-api/device-storage/delete-file), [rename a file](device-api/device-storage/rename-file), [create new file](device-api/device-storage/create-new-file), [list files](device-api/device-storage/list-files) and [update a file](device-api/device-storage/update-file)
- Managing user interactions of [soft-keys](keys-file) (you can [simulate those](simulate-softkeys) while testing as well)
- Creating a quick [toast](toaster) or a longer-lasting [notification](notification)
- [Getting the version number](get-version-number) so your app knows what the phone is capable of and what feature to deliver
- Get to know [mozActivity and webActivity](mozActivity-webActivity)

## Testing your app (KaiOS 2.5)

- Include your app details in a good [`manifest.webapp`](/development/manifest)
- [Martin Kaptein's guide to sideloading apps on KaiOS](https://kaptein.me/blog/sideloading-and-deploying-apps-to-kai-os/) ([video by KaiOS Technologies](https://www.youtube.com/watch?v=wI-HW2cLrew))
   - Looking for a beginner-friendly version of this guide? [WebIDE](/development/webide)
- [Debugging service workers on KaiOS](/development/debugging-service-workers-on-kaios)

> Hey rooting people, why are you wandering around here? This place is for developing apps on KaiOS, not destroying the OS itself! [Go back to where you belong!](/root)
{.is-info}

---
---

> **The below portion of the page is deprecated due to being too complicated.**
{.is-warning}

## Get to know KaiOS and all the tools and guides to tame it!

 - [Tutorials for KaiOS development - all YouTube videos](https://www.youtube.com/playlist?list=PLrmJqZiRHC9MOyfHtlf-nL4f2c7DxotrR)
 - [What is KaiOS?](https://blog.bananahackers.net/farooqkz/a-not-so-brief-introduction-to-kaios-and-app-development-for-it)

## Requirements for app development

1. [Debug mode](debug-mode): Your [device](/devices) must be debug-enabled.
2. [ADB and fastboot](/development/adb-and-fastboot): A versatile command line tool for Android/KaiOS
3. [WebIDE](webide)

[How to enable the Developer menu](developer-menu): The hidden menu can be activated using an app or an ADB shell with root privileges.

## Snippets
- [delete a file](device-api/device-storage/delete-file)
- [rename a file](device-api/device-storage/rename-file)
- [create new file](device-api/device-storage/create-new-file)
- [list files](device-api/device-storage/list-files)
- [update file](device-api/device-storage/update-file)
- [keys](keys-file)
- [toaster](toaster)
- [notification](notification)
- [get version number](get-version-number)
- [mozActivity](mozAcitivity-open-settings-app)
- [webActivity](webAcitivity-snippets)
- [smooth-center-scrolling](smooth-center-scrolling)
- [simulate SoftKeys](simulate-softkeys)

## Other useful tools

 - [Screen mirroring](screen-mirroring): Scripts to take screenshot and mirror the screen of your KaiOS(or FFOS) device.
 - [EDL tools](edl): Firehose/Sahara client fork for MSM890x development.
 - [SP Flash Tool](https://www.evagabond.me/2018/01/install-use-sp-flash-tool-linux-ubuntu.html): Use SP Flash Tool in Linux/Ubuntu systems.

### Other development tools

 - [GdeploY (on Gitlab)](https://gitlab.com/suborg/gdeploy): CLI application manager for KaiOS using Node.js
 - [XPCshell (on Github)](https://github.com/jkelol111/make-kaios-install): Command line tools to install KaiOS apps.
 - [make-kaios-install](https://github.com/jkelol111/make-kaios-install): Command-line tools to install packaged and hosted apps using the KaiOS remote debugging protocols.
 
## Resources for KaiOS developers

 - [Your first app](your-first-app): Basic guide provided by us, BananaHackers.
 - [Device APIs](device-api): a wide variety of APIs.
 - [`manifest.webapp`](manifest): application name, version, etc.
 - [Import apps](/development/installation): How to import/install apps

 - [Developing for KaiOS wirelessly(for example with an Android tablet)](/development/developing-for-kaios-wirelessly)

### External resources

 - [MDN web docs](https://developer.mozilla.org/en-US/docs/Web): Documentation and tutorials for web development, essential resource for every web developer.
 - [Developer.kaiostech.com](https://developer.kaiostech.com): Official KaiOS sources portal for developers.
 - [FFOS Appdev FAQ](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/Firefox_OS_apps/App_development_FAQ): could be out-of-date but some Q/A might still be useful.
 - [KaiOS Development Wiki](http://ukaiosdev.wikidot.com/): Usermade wiki with KaiOS development experience.
 - [StackOverflow.com](https://stackoverflow.com/): When you have a problem, this place has the answer most of the time. (high quality Q/A site)
 - [W3schools.com](https://www.w3schools.com/): Learn HTML, JS and CSS from scratch.
 - [Busybox.net](http://busybox.net): Linux sources for ROOT development.
 - [B2G Web APIs (mirror)](https://contest-server.cs.uchicago.edu/ref/JavaScript/developer.mozilla.org/en-US/docs/Archive/B2G_OS/API.html): You will definitely need this to develop for KaiOS 2.x which is mostly just B2G for phones with keypad and without touch.
 
