---
title: Wiki Ideas
description: Ideas for pages/topics we could add to this wiki
published: true
date: "2023-12-07T09:45:51.956Z"
dateCreated: "2020-10-29T22:32:17.165Z"
authors:
  - "4Omin"
  - cyan2048
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 4
  path: wiki-ideas
  hash: "442afdbd0b70ce81a2c1b35b886e95199b753c06"
---

# Wiki Ideas
Some additional ideas for wiki topics. (additional to the information that we transfer from the current website)

- [ ] History of BananaHackers and this Wiki
- [ ] How to use Git
	- [ ] Why should I care? what is this?
  - [ ] How do I do a merge request in Gitlab
    - [ ] How do I rebase my branch?


- [ ] App development
	- [ ] HTML5/CSS/JS develpment resources
  - [ ] Tutorials of simple hello-world apps
  	- [ ] get started - plain html/js
    - [ ] get started - (p)react + webpack
  - [ ] Transpiling and compressing code with babel/webpack
  - [ ] Tips and Tricks for KaiOS app development
  - [ ] Publishing your app
    - [ ] To the Bananahackers Store
    - [ ] To the KaiStore

- [ ] Pages about Projects (what is it, history, source code / download location, usage)
  - [ ] OmniSD
  - [ ] Wallace Toolbox
  - [ ] BananaHackers Store
  - [ ] BananaHackers Youtube channel? (maybe a section about the tutorial competiton)
  - [ ] GerdaROM

- [ ] "Glossary" page/s about general terms / programs
  - [ ] ADB
  - [ ] Fastboot
  - [ ] Nodejs and npm (what it is, what it is usefull for, instalation methods)
  - [ ] Firehose loader
  - [ ] Python (what it is, what it is usefull for, instalation methods)
  - [ ] Enviroment variables
  - [ ] Unix Timestamp (short explaination maybe link to wikipedia for more info)

- [ ] Contribute to this wiki
  - [ ] Rules
  - [ ] How to get approved as a contributer to this wiki
  - [ ] (later) Translate Pages of this wiki


- [ ] Templates
  - [ ] for common messages like WIP, Stub, Need Research, etc.
  - [ ] for adding new Device APIs: permissions, errors, interfaces, etc.
  - [ ] for safe and unsafe/extreme guides.

- [ ] Privacy Policy (when creating an account we collect data, also we might include some analytics later to see what topics are relevant for users)




| Model name | Version | DBG | Note |
|---|---|---|---|
| Nokia 8110 4G | 2.5.117.00.17.01 | ✅ |
| Nokia 2720 Flip | 2.5.2.240.00.17.02 | ⚠️ | Debug-enabled on 2.5.2, requires permanent root via boot partition patching on 2.5.2.2 |
| Nokia 800 Tough | 2.5.2.240.00.17.01 | ⚠️ | Debug-enabled on 2.5.2, requires permanent root via boot partition patching on 2.5.2.2 |
| Nokia 8000 4G | 2.5.420.00.17.01 | ✅ | No engmode-extension apps, requires boot partition patching to root |
| Nokia 6300 4G | 2.5.430.00.17.01 | ✅ | No engmode-extension apps, requires boot partition patching to root(excl. TA-1324 not rootable due to different PK_HASH ⇒ no substitute loader) |
| Nokia 2720 V Flip | 2.5.410.00.17.12 | 🔒 | Rooting procedures should be the same as 8000 4G/6300 4G, but phone rejects patched boot image |
| Nokia 2760 Flip | 3.1 | 🔒 | ADB reports as unauthorized |
| Nokia 2780 Flip | 3.1 | ⚠ | Custom firmware &amp; manual injection to sideload, no debugging. ADB reports as unauthorized |
| CAT B35 | 2.5.1 | ⚠ | Requires extracting using EDL and editing ADB hex on data partition |
| Doro 7050 | 2.5.x | ❓ |
| Doro 7060/7070 | 2.5.1 | ❓ |
| Energizer E241 | 2.5.1.1 | ❓ |
| Energizer E241s | 2.5.1.22.5.3.2 | ✅ | there appears to be two revisions of this phone? |
| Energizer E242s | 2.5.3.2 | 🔒 | Credits to u/CaramelSpoonful on Reddit for confirming |
| Energizer E280s | 2.5.3.2 | ✅ | Credits to u/gogolplex-pt on Reddit for confirming |
| Energizer E282sc | 2.5.3.2 | 🔒 | Credits to u/nicalejo on Reddit for confirming |
| Energizer H280s | 2.5.1.12.5.3.2 | ❓ | there appears to be two revisions of this phone? |
| Alcatel 3078 3G | 2.5.1.1 | ❓ |
| Alcatel 3088X | 2.5.1.1 | ✅ | W2D for debug mode |
| Alcatel Go Flip 1/2(4044v) | 1.0 | ✅ | After turning on debugging mode, dial ##3424# to enable serial port |
| Alcatel Go Flip 3/Alcatel SMARTFLIP | 2.5.2 | ⚠️ | Requires permanent root by patching the boot partition |
| Alcatel Go Flip 4 (4056w) | 3.0 | 🔒 | ADB reports as unauthorized.Credits to u/tbrrss on Reddit for confirming |
| Alcatel MyFlip (A405DL) | 2.5.x | ⚠ | Requires extracting using EDL and editing ADB hex on data partition |
| Alcatel MyFlip 2 (A406DL) | 2.5.4 | ✅ | No engmode-extension apps, no rooting |
| AT&amp;T Cingular Flip IV (U102AA) | 2.5.3.1 | ✅ | No rooting (confirmed on 2.5.3) |
| AT&amp;T Cingular Flex | 2.5.4 | ✅ | No engmode-extension apps, no rooting |
| AT&amp;T Cingular Flex 2/Cricket Debut Flex | 3.1 | 🔒 | ADB reports as unauthorized.Credits to u/canyouswim73 on Reddit for confirming |
| Cricket Debut Flip | 3.1 | 🔒 | ADB reports as unauthorized |
| TCL Flip Pro | 3.0 | 🔒 | ADB fails to detect device |
| IRIS Flip | 3.1 | 🔒 | First phone with eSIM support and 1GB of RAM. To enable ADB access, dial *#*#9527#*#*. DevTools is restricted for now |
| myPhone Up Smart 3G | 2.5.1.1 | ❓ |
| myPhone Up Smart LTE | 2.5.3.1 | 🔒 | ADB reports as unauthorized |
| Crosscall Core-S4 | 2.5.3.2 | ✅ | No engmode-extension apps |
| Maxcom MK241 | 2.5.1 | ❓ |
| Maxcom MK281 | 2.5.1.1 | ✅ |
| Accent Nubia 50K | 2.5.1.1 | ❓ |
| Accent Nubia 60K | 2.5.1.1 | ❓ |
| Jazz Digit 4G | 2.5.3.1 | ❓ |
| MTN Smart 3G | 2.5.1.2 | ❓ |
| Multilaser/ObaPhone ZAPP | 2.5.1.1 | ✅ |
| Multilaser ZAPP II 3G | 2.5.1.2 | ✅ |
| TTfone TT240 | 2.5.1.1 | ✅ |
| BKAV C85 | 2.5.1.1 | ❓ | Imported from China and sold in Vietnam with limited quantity. If you have this phone, contact #device-dev on our Discord server. |
| Viettel V6504 | 2.5.3.2 | ❓ | Press and hold 2 on boot to enter Recovery mode |
| Itel it9200 4G | 2.5.1.2 | ❓ |
| Itel it9300 | 2.5.1.1 | ❓ |
