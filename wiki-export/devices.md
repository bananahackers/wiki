---
title: Devices
description: "REDIRECT: https://bananahackers.notion.site/devices"
published: true
date: "2026-07-22T16:54:57.961Z"
dateCreated: "2024-06-08T15:57:54.960Z"
authors:
  - "Bùi Minh Đức"
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 137
  path: devices
  hash: "3e4f30215a1abdc4180352b5ee68cd58bdce390a"
---

<!--
		Please note that this page is no longer maintained and updated, and the team is currently keeping this page only as reference information while we transition to the new database based on Notion. For new device submissions, visit https://bananahackers.notion.site/devices

		Dedicated device pages shall still be published on BananaHackers Wiki as usual. You can provide a link to your page when submitting the device to the Notion database. We are planning to move those elsewhere at an unknown date.

		BananaHackers team will keep the Wiki running on our hosting provider, Uberspace, for as long as our fund allows; 2029 at the moment. With the limited team capacity, slow development progress of upstream Wiki.js, and the predicted state of KaiOS as an operating system, we are doing our best to keep the KaiOS development and customisation space on track.
-->

> This page lacks the following devices: JioPhone Prima 2, HCmobi 4G Flip, B-Felix BF401, B-Felix BF402, and Energizer E288s.
>
> All of these devices are considered untested.
> {.is-danger}

This device table is taken from [tbrrss's blog](https://kaios.dev/2024/03/the-complete-list-of-kaios-phones-2024/), some information taken from bmndc's device table.

This list was possible thanks to the feedbacks of our users, all people like you, and serves to guide developers in choosing a KaiOS device on which they can test applications, study bugs and improve the operating system as freely as possible using [ADB](/development/adb) and [development tools](/development/webide).

Its thanks to the research of the community that it was possible to "free" these phones by bringing together the experiences of each of us.

|           | What does this emoji mean? |
|:---------:|:---------------------------|
| &#x2705;  | <p><strong>Debug-enabled.</strong> ADB and DevTools can usually be used right away, after turning on debugging mode.</p><p>To turn on debugging mode, open https://w2d.js.org on the device and follow the instructions. On some devices, it can also be activated by dialing `*#*#33284#*#*` or `*#*#0574#*#*` (see that device page for details).</p> |
| &#x26d4;  | <p><code>devtools.apps.forbidden-permissions</code> restriction is active on this device, which prohibits installing apps with <code>embed-apps</code>, <code>embed-widget</code> or <code>engmode-extension</code> permissions.</p><p>Remove this restriction by clearing the corresponding Device Preferences string.</p><p>(this is implied by default on KaiOS 2.5.3 onwards, but Cyan insists I add this symbol anyway)</p> |
| &#x26a0;  | Check the Notes column for any notes for accessing ADB and DevTools on this device. |
| &#x1f512; | Accessing ADB and DevTools on this device is **NOT** possible via the current means at the moment. More research is needed. |
| &#x2753;  | BananaHackers team or other users haven't tested this device against the current methods. Contributions are welcome! |

<!-- NOTE FOR CONTRIBUTORS:
* KaiOS ver. (KaiOS version): ONLY put the latest version number of KaiOS running on the device. For example, the Nokia 8110 4G originally had KaiOS 2.5.0 but now runs KaiOS 2.5.1, the value for this column would be `2.5.1`
* Debug?: Put at most two emojis in this column, according to the definition table above. Debug-enabled emoji can go with Forbidden permissions or Warning emojis. Other category emojis must be standalone. For devices that can't type emojis, you can use the HTML codes above.
* Notes: Any additional information that isn't covered by the definition table can be put here. -->

| OEM | Model name | KaiOS ver. | Debug? | Notes | Market | Form factor |
|-----|------------|------------|:------:|-------|--------|-------------|
| GreatCall | [Jitterbug Flip](/devices/tcl/alcatel-4043s) | 2.5 | ✅ | Originally runs FirefoxOS 2.2 but was later updated to use KaiOS 2.5 | US | Flip |
| Alcatel | [Alcatel GO FLIP 2](/devices/tcl/alcatel-4044) | 1.0 | ✅ | dial `##3424#` after enabling debug mode | US | Flip |
| Alcatel | [Alcatel GO FLIP 3](/devices/tcl/alcatel-4052) | 2.5 | 👹 |  | US | Flip |
| Alcatel | Alcatel GO FLIP 4 | 3.0 | 🔒 | ADB unauthorized, u/tbrrss | US | Flip |
| Alcatel | Alcatel SMARTFLIP | 2.5 | 👹 |  | US | Flip |
| TCL | TCL Flip Pro | 3.0 | 🔒 | ADB does not detect device | US | Flip |
| TCL | TCL Flip 3 | 3.1 | 🔒 | ADB unauthorized | US | Flip |
| TCL | TCL Flip 4 | 4.0 | ✅⚠️ | <p>Normal userspace ADB shell and features work out of the box, but FF Nightly's remote debugger can't connect to this device (different TCP port?)</p><p><code>appscmd</code> returns "ADB Error Missing package".</p><p><i>kudos to helixnebula77 on Discord!</i></p> | US | Flip |
| Jio | [JioPhone](/devices/jio-phone) | 2.5 | 👹 |  | India | Candybar |
| Jio | [JioPhone 2](/devices/jio-phone) | 2.5 | 👹 |  | India | QWERTY |
| Jio | JioPhone Prima 4G | 2.5 | ❓ |  | India | Candybar |
| CAT | CAT B35 | 2.5.1 | 👹👾  | Requires extracting using EDL and using w2d to enable debugging. | Global | Candybar |
| Doro | [Doro 7050/60/70](/devices/doro-706070507070) | 2.5 | 👾 | FFBM must first be enabled via Power + Vol-, run the command `adb shell start b2g`, and make the dev menu permanent via Wallace Toolbox | Global | Flip |
| Maxcom | [Maxcom MK241](/devices/Maxcom-MK241) | 2.5.1 | 👹 |  | Europe | Candybar |
| Maxcom | [Maxcom MK281](/devices/Maxcom-MK281) | 2.5.1.1 | 👾 |  | Europe | Candybar |
| Maxcom | Comfort MK399 | 2.5 | ❓ |  | Europe | Flip |
| Multilaser | Multilaser ZAPP | 2.5 | ✅ |  | Brazil | Candybar |
| Multilaser | Multilaser ZAPP II 3G | 2.5 | 👾 |  | Brazil | Candybar |
| myPhone | Up Smart 3G | 2.5 | ❓ |  | Europe | Candybar |
| myPhone | Up Smart LTE | 2.5 | 🔒 |  | Europe | Candybar |
| Positivo | Positivo P70S | 2.5 | ✅ |  | Brazil | Candybar |
| Hammer | Hammer 5 Smart | 2.5 | ❓ |  | Europe | Candybar |
| HMD | [Nokia 8110 4G](/devices/nokia/nokia-argon) | 2.5.1 | ✅ |  | Global | Candybar |
| HMD | [Nokia 2720 Flip](/devices/nokia/nokia-beatles) | 2.5.2.2 |  | Debug-enabled on KaiOS 2.5.2 (until build <abbr title="number">no.</abbr> 22.xx.xx.xx)<br>Requires patching the boot partition beforehand on KaiOS 2.5.2.2 (from build <abbr title="number">no.</abbr> 30.00.17.05) | Global | Flip |
| HMD | [Nokia 800 Tough](/devices/nokia/nokia-coconut) | 2.5.2.2 | 👹 | Debug-enabled on KaiOS 2.5.2 (until build <abbr title="number">no.</abbr> 22.xx.xx.xx)<br>Requires patching the boot partition beforehand on KaiOS 2.5.2.2 (from build <abbr title="number">no.</abbr> 30.00.17.05) | Global | Candybar |
| HMD | Nokia 2720 V Flip | 2.5.4 | 🔒 |  | US | Flip |
| HMD | [Nokia 6300 4G](/devices/nokia/nokia-leo) | 2.5 | ✅⛔ |  | Global | Candybar |
| HMD | [Nokia 8000 4G](/devices/nokia/nokia-sparkler) | 2.5 | ✅⛔ |  | Global | Candybar |
| HMD | Nokia 2760 Flip | 3.0 | 🔒 | ADB unauthorized | US | Flip |
| HMD | [Nokia 2780 Flip](/devices/nokia/nokia-weeknd) | 3.1 | 👹 | ADB unauthorized | US | Flip |
| HMD | HMD Barbie Phone | 3.1 | 🔒 |  | US | Flip
| TracFone | My Flip 2 4G | 2.5 | ✅⛔ |  | US | Flip |
| Cingular | Cingular Flex 4G | 2.5 | ✅⛔ | No rooting | US | Flip |
| Cingular | Cingular Flex 2 (Debut Flex) | 3.1 | 🔒 | Debugging mode can be turned on with W2D, but phone shows up in ADB as `unauthorized` (thanks u/canyouswim73!) | US |  |
| Cingular | Cingular Flip 2 | 1.0 | ✅ |  | US | Flip |
| Cingular | Cingular Flip 3 (Q28A) | 2.5 | 👹 |  | US | Flip |
| Consumer Cellular | [IRIS Flip](/devices/iris-flip) | 3.1 | 🔒 | Enable ADB via `*#*#9527#*#*` | US | Flip |
| Orbic | Journey V 4G | 2.5 | ❓ |  | US | Flip |
| Orbic | [JOURNEY Pro 4G](/devices/orbic-o4f231) | 3.1 | ❓ |  | Japan | Flip |
| Blu | Zoey Smart 3G | 2.5 | 👾 |  | Global | Candybar |
| Blu | Tank Mega | 2.5 | ❓ |  | Global | Candybar |
| Blu | Flex B300V | 3.1 | ❓ |  | Global | Flip |
| Cricket | Debut Flip | 3.1 | 🔒 |  | US | Flip |
| SPC | Jasper | 2.5 | ❓ |  | Europe | Flip |
| SPC | Jasper 2 4G | 2.5 | ❓ |  | Europe | Flip |
| TIM | TIM Social 4G | 2.5 | ❓ |  | Europe | Candybar |
| Aspera | Aspera R40 | 2.5 | ❓ |  | Australia | Candybar |
| Aspera | Aspera F30 4G | 2.5 | ❓ |  | Australia | Candybar |
| R3Di | FR150 Bright Flip | 2.5 | ❓ |  | US | Flip |
| Mobicel | S1 Smart 4G | 2.5 | ❓ |  | South Africa | Candybar |
| MTN | MTN Smart | 2.5 | ✅ |  | Africa | Candybar |
| Jazz | Digit 4G | 2.5 | ❓ |  | Pakistan | Candybar |
| Jazz | Digit 4G Music | 2.5 | ❓ |  | Pakistan | Candybar |
| Jazz | Digit 4G Elite | 2.5 | ❓ |  | Pakistan | Candybar |
| Jazz | Digit 4G Power | 2.5 | ❓ |  | Pakistan | Candybar |
| Jazz | Digit 4G Power Max | 2.5 | ❓ |  | Pakistan | Candybar |
| Jazz | Digit 4G Bold | 2.5 | ❓ |  | Pakistan | Candybar |
| Jazz | Digit 4G Star | 2.5 | ❓ |  | Pakistan | Candybar |
| Jazz | Digit 4G Defender | 2.5 | ❓ |  | Pakistan | Candybar |
| Jazz | Digit 4G Shine | 2.5 | ❓ |  | Pakistan | Candybar |
| Orange | Sanza | 2.5 | ✅ |  | Africa | Candybar |
| Orange | Sanza XL 4G (it9301) | 2.5 | ✅ |  | Africa | Candybar |
| Orange | Neva Link | 2.5 | ❓ |  | Global | Flip |
| Orange | Neva Mini | 2.5 | ❓ |  | Global | Candybar |
| Orange | Orange K2 | 2.5 | ❓ |  | Africa | Candybar |
| Alcatel | Alcatel 3078 | 2.5 | ❓ |  | LATAM | Candybar |
| Alcatel | Alcatel 3088 | 2.5 | ❓ |  | Global | Candybar |
| Alcatel | Alcatel 3088X | 2.5 | ❓ |  | LATAM | Candybar |
| Altan | Altan K26 | 2.5 | ❓ |  | Mexico | Candybar |
| Energizer | Energizer H280S | 2.5 | ✅ |  | Global | Candybar |
| Energizer | Energizer E241S | 2.5 | ✅ |  | Global | Candybar |
| Energizer | Energizer E280S | 2.5 | ✅ | u/gogolplex-pt | Global | Candybar |
| Energizer | Energizer E282SC | 2.5 | 🔒 | u/nicalejo | Global | Flip |
| Energizer | Energizer E242S | 2.5 | 🔒 | u/CaramelSpoonful | Global | Candybar |
| TECNO | TECNO T901 | 2.5 | ❓ |  | Africa | Candybar |
| TECNO | TECNO T920d 4G | 2.5 | ❓ |  | Africa | Candybar |
| Tigo | Tigo T-Smart | 2.5 | ✅ |  | Africa | Candybar |
| VMK | Elikia Moke 2 | 2.5 | ❓ |  | Africa | Candybar |
| Muni | Muni Smart 4G | 2.5 | ❓ |  | Africa | Candybar |
| Lemok | Lehumo Smart 4G | 2.5 | ❓ |  | Africa | Candybar |
| QMobile | QMobile 4G Plus | 2.5 | ✅ |  | Pakistan | Candybar |
| Vodacom | Smart Kitochi (Azumi) | 2.5 | ❓ |  | Tanzania | Candybar |
| Vodacom | Smart Kitochi (Vida) | 2.5 | ❓ |  | Tanzania | Candybar |
| Vodacom | Vibe 4G | 2.5 | ❓ |  | Lesotho | Candybar |
| Qubo | Qubo Rainbow P280 | 2.5 | ❓ |  | Europe | Candybar |
| GeoPhone | GeoPhone T15 | 2.5 | ❓ |  | Bangladesh | Candybar |
| GeoPhone | GeoPhone T19 | 2.5 | ❓ |  | Bangladesh | Candybar |
| GeoPhone | GeoPhone T19i | 2.5 | ❓ |  | Bangladesh | Candybar |
| CellAllure | Smart Temp | 2.5 | ❓ |  | LATAM | Candybar |
| DIXON | DIXON XK1 | 2.5 | ❓ |  | South Africa | Candybar |
| RAM9 | RAM9 Plum 4G | 2.5 | ❓ |  | Global | Candybar |
| Xandos | Xandos X5 3G | 2.5 | ❓ |  | Mexico | QWERTY |
| GHIA | [GHIA GQWERTY](/devices/ghia-gqwerty) | 2.5.1.2 | ✅ |  | Mexico | QWERTY |
| GHIA | GHIA KoX1 | 2.5 | ❓ |  | Mexico | Candybar |
| GHIA | GHIA GK3G | 2.5 | ❓ |  | Mexico | Candybar |
| Logicom | [Kay 283](/devices/logicom-lk283) | 2.5.1 | ✅ |  | Europe | Candybar |
| Logicom | Kay 284 4G | 2.5 | ✅⛔ | [@xy_cy on r/KaiOS Discord Server](https://discord.com/users/1228357641307422754) | Europe | Candybar |
| Hyundai | Hyundai L365 | 2.5 | ❓ |  | Global | Flip |
| VIETTEL | VIETTEL V6504 | 2.5 | ❓ | Press and hold 2 on boot to enter Recovery mode | Vietnam | Candybar |
| VIETTEL | VIETTEL V1207 | 2.5 | ❓ |  | Vietnam | Candybar |
| VIETTEL | VIETTEL BKAV C85 | 2.5 | ❓ |  | Vietnam | Candybar |
| Corn | Smart K 3G | 2.5 | ❓ |  | Global | Candybar |
| Telma | Wi-kif 3G | 2.5 | ❓ |  | Africa | Candybar |
| Telma | Wi-kif 4G+ | 2.5 | ❓ |  | Africa | Candybar |
| Telma | Wi-kif Max 4G | 2.5 | ❓ |  | Africa | Candybar |
| Crosscall | [Core-S4](/devices/crosscall-core-s4) | 2.5.3.2 | ✅⛔ |  | Europe | Candybar |
| i-PLUS | i-PLUS i4G | 2.5 | ❓ |  | Africa | Candybar |
| iPRO | iPRO Geniphone A22 | 2.5 | ❓ |  | Global | Candybar |
| iPRO | iPRO Smart 2.4S | 2.5 | ❓ |  | Global | Candybar |
| WINTEK | W209 3G | 2.5 | ❓ |  | Ethopia | Candybar |
| Symphony | Symphony PD1 4G | 2.5 | ❓ |  | Bangladesh | Candybar |
| VGO TEL | VGO TEL Smart HiFi | 2.5 | ❓ |  | Pakistan | Candybar |
| Unitel | Unitel Wifone (M42445) | 2.5 | ❓ |  | Africa | Candybar |
| Safaricom | Kimem Kerefa | 2.5 | ❓ |  | Africa | Candybar |
| Gigaset | Gigaset GL7 | 2.5 | ❓ |  | Europe | Flip |
| Smart | Smart Nano II | 2.5 | ❓ |  | Global | Candybar |
| Logan | Panita | 2.5 | ❓ |  | LATAM | Candybar |
| Unonu | Unonu K8 | 2.5 | ❓ |  | LATAM | Candybar |
| Sveon | Sveon SMB300 | 2.5 | ❓ |  | LATAM | Candybar |
| Logicom | Logic B8K Dual | 2.5 | ❓ |  | Global | Candybar |
| IKU | IKU V400 | 2.5 | ✅ |  | UAE | Candybar |
| Nobby | Nobby 231 | 2.5 | ✅ |  | Russia | Candybar |
| Nobby | Nobby 240 LTE | 2.5 | ❓ |  | Russia | Candybar |
| IDC | IDC Voice 20 4G | 2.5 | ❓ |  | Russia | Candybar |
| Wonder | Wonder L2407 4G | 2.5 | ✅ |  | Kenya | Candybar |
| Africell | Afriphone Smart 3G | 2.5 | ❓ |  | Africa | Candybar |
| Zantel | Zantel Smarta | 2.5 | ❓ |  | Tanzania | Candybar |
| Smart | Smart TZ1 | 2.5 | ❓ |  | Tanzania | Candybar |
| Advan | Hape Online 4G | 2.5 | ❓ |  | Indonesia | Candybar |
| WizPhone | WizPhone WP006 | 2.5 | ❓ |  | Indonesia | Candybar |
| Sigma | X-Style S3500 sKai | 2.5 | ❓ |  | Ukraine | Candybar |
| Blackview | [Blackview N1000](/devices/blackview-n1000) | 2.5.3.2 | 👹 | [timofei.agafonov on r/KaiOS Discord Server](https://discord.com/channels/472006912846594048/472006912846594050/1329457139449856093), use https://github.com/bkerler/mtkclient to boot patch | Ukraine | Candybar |
| Lanix | Lanix U340 | 2.5 | ❓ |  | Mexico | Candybar |
| Accent | Accent Nubia 50K | 2.5 | ✅ |  | Morocco | Candybar |
| Accent | Accent Nubia 60K | 2.5 | ❓ |  | Morocco | Candybar |
| Flow | Alpha B10 Flow | 2.5 | ❓ |  | Caribbean | Candybar |
| Econet | Econet Atom 3G | 2.5 | ❓ |  | Zimbabwe | Candybar |
| TTfone | [TTfone TT240](/devices/ttfone-tt240) | 2.5.1.1 | ✅ | [.yarnamamite on r/KaiOS Discord Server](https://discord.com/channels/472006912846594048/472006912846594050/1173821435802820648) | UK | Candybar |
| ZTE | ZTE Z2316 4G | 2.5 | ❓ |  | Global | Candybar |
| ZTE | ZTE Z2317 4G | 2.5 | ❓ |  | Global | Candybar |
| Mango | AKEZA 4G | 2.5 | ❓ |  | Rowanda | Candybar |
| Mango | AKABUTO 4G | 2.5 | ❓ |  | Rowanda | Candybar |
| Itel | Itel it9200 4G | 2.5.1.2 | 👾 | [imchocomint on r/KaiOS Discord Server](https://discord.com/channels/472006912846594048/472006912846594050/1260455981218009120) | Global | Candybar |
| Itel | Itel it9300 | 2.5 | ❓ |  | Global | Candybar |
| Lava | Lava Captain 11 3G | 2.5 | ❓ |  | Global | Candybar |
| Condor | Condor FP216L | 2.5 | ❓ |  | Global | Candybar |
| Aligator | Aligator K50 eXtremo | 2.5 | ❓ |  | Czechia | Candybar |
| Fise | Fise M32421 | 2.5 | ❓ |  | Global | Candybar |
| Fise | Fise M32424 | 2.5 | ❓ |  | Global | QWERTY |
| Fise | Fise M32428 | 2.5 | ❓ |  | Global | Candybar |
| Fise | Fise M42421 | 2.5 | ❓ |  | Global | Candybar |
| Fise | Fise M42421A | 2.5 | ❓ |  | Global | Candybar |
| Fise | Fise M42428 | 2.5 | ❓ |  | Global | Candybar |
| Fise | Fise M32433 3G | 2.5 | ❓ |  | Global | Candybar |
| Fise | Fise M42433 | 2.5 | ❓ |  | Global | Candybar |
| Fise | Fise M42842 | 2.5 | ❓ |  | Global | Flip |
| Kammunica | La Mano | 2.5 | ❓ |  | Europe | Candybar |
| G-Plus | G-Plus F5 | 2.5 | ❓ |  | Taiwan | Candybar |
| Red-X | Red X Revolver | 2.5 | ❓ |  | Papua New Guinea | Candybar |
| BMobile | BMobile W125K | 2.5 | ❓ |  | Europe | Candybar |

[W2D]: https://w2d.bananahackers.net

---

# Guide

**The sideload of applications and the ability to access the debug tools belongs to the nature of Firefox OS, which is the heart that moves KaiOS, and should be so for all.**

The devices supported by the Development Tools (WebIDE, kaiosrt, ADB, etc...) require access to the [USB debugging](/development/debug-mode), normally accessible [using codes](/devices/debug-enabled), however, there are many devices whose access requires [specific tools](/development) to manipulate the partitions, safely ([userdata](/install-omnisd/enable-adb-devtools) or [cache](/install-omnisd/cache-injection)) or in a risky way ([boot](/root/custom-firmware)). **It all depends on the OEMs and their decision to hide or not the natural properties of the software once installed on their devices.**

After two years of research, since summer 2018, we have finally come to a precise pattern on how jailbreak works on different KaiOS devices.

The approach is based on the type of processor used on the device, Qualcomm, Spreadtrum or Mediatek ([learn more here](/install-omnisd/)):

**Qualcomm** devices are the most prone to OEM blocking (CAT, Doro, Alcatel...), but for some of them debugging is the easier (Nokia), using just one code.

**Spreadtrum** devices use codes, just like Qualcomm phones, but statistically they are the most numerous among debug-enabled devices.

**Mediatek** devices do not have codes, but are much more versatile for Fastboot connections.

The devices in this list are broken down according to five search situations in which the researcher attempted to enable USB debugging and the Developer menu. We can further subdivide them on the basis of effectiveness and utility:

**From the first to the fourth** situation all the devices enabled for debugging are listed.

**The fifth** concerns devices that are still locked (for now).

We start by listing the debug-enabled devices, and then move on to locked phones up, ending with the devices unknown. If you want to let us know about any KaiOS phone, please edit the wiki. It will be of great help to other people like you. Because alone we are nothing, but all together we are so much!

Let's see them together. Just click on the devices with the name underlined for more details.

## Devices where debugging is possible

Start by reading the device class features listed below to understand what you can do with your device. Detect the chipset model, so you know where to start.

### using the integrated browser (BONUS)

This solution is not based on any particular situation, as it is a natural capability of KaiOS, discovered on September 22, 2020 by Tbrrss (on Discord) and implemented in a web page by Luxferre. It consists to connect the browser of your phone to [https://w2d.bananahackers.net/](https://w2d.bananahackers.net/) to open the hidden Developer Menu, then select "Debugger" and enable "ADB and DevTools", a bug icon should appear in the system tray above. Try it now from your KaiOS phone:

[https://w2d.bananahackers.net](https://w2d.bananahackers.net)

Listed below are all devices on which Development Tools have been proven to work properly and without adding patches to the boot partition:

- [Alcatel 4044C/N/W](/devices/alcatel-ot-4044)
- AT&T Cingular Flip IV \[U102AA\]
- [BLU Zoey Smart](/devices/spreadtrum-based)
- [Doro 7050 \[DFC-0180\]](/devices/doro-706070507070)
- [Doro 7060 & 7070 \[DFC-0190\]](/devices/doro-706070507070)
- [Jio Lyf F10Q/F30C](/devices/jio-phone)
- [Jio Lyf F50Y/F90M](/devices/jio-phone)
- [Jio Lyf F120B/F220B](/devices/jio-phone)
- [Jio Lyf F250Y](/devices/jio-phone)
- [Jio Lyf LF-2403/2403N](/devices/jio-phone)
- [Maxcom MK281](/devices/Maxcom-MK281)

**This solution has proven effective not only for debug-enabled devices** (situation 1 and 2), **but also for many models that have been classified as "Debug-locked"**, for example, Blu Zoey Smart, various Qualcomm-based Jio phones and CAT B35 (see situation 4). NOTE that only Doro-branded KaiOS phones require to be started in FFBM mode in order to use ADB and WebIDE.

On any other device, if using the "adb devices" command you get "unauthorized" as output message, you probably need to patch the boot partition. Use Fastboot (see [MEDIATEK-BASED](/devices/mediatek-based) devices) or jump to the situation 4.

### Using one code(situation 1)

This situation is typical of Qualcomm-based devices. If the code `*#*#33284#*#*` needed for debugging works, we must verify if we have access to ADB and WebIDE.

Listed below are all Qualcomm-based devices where this rule is confirmed:

- [Alcatel 4044O](/devices/alcatel-ot-4044)
- [Alcatel 4044T](/devices/alcatel-ot-4044)
- [Nokia 800 Tough](/devices/nokia-coconut)
- [Nokia 2720 Flip](/devices/debug-enabled)
- [NOKIA 8110 4G](/devices/nokia-8110-4g)
- [Nokia 8110 4G (Jio version)](/devices/nokia-8110-4g)

Although this situation is the easiest to move into, many other Qualcomm-based devices (for example Doro, CAT and Maxcom) are more likely to be "debug-locked" by their manufacturers, so by knowing this rule, we can be more aware of the problems we might encounter if we wanted to develop applications on a KaiOS device (skip to the points 4 and 5 for more information about debug-locked Qualcomm phones).

### Using two codes(situation 2)

This situation is typical of Spreadtrum-based devices. If the code `*#*#33284#*#*` needed for debugging works, we must verify if we have access to ADB and WebIDE. If the result is negative, enable debugging using the code `*#*#0574#*#*` and retry the access to [ADB](/development/adb) and [WebIDE](/development/webide). If all goes well we can use [Wallace-toolbox](/root/temporary-root) to perform a "privileged factory reset" and make the jailbreak permanent. Like before, all Spreadtrum-based phones where this rule is confirmed are listed here:

- Energizer E241
- Energizer E241s
- Energizer H280s
- IKU V400
- MTN Smart 3G
- Nobby 231
- Orange Sanza
- Orange Sanza XL
- Positivo P70S
- QMobile 4G Plus
- Tigo T-Smart
- Wonder L2407 4G
- Accent Nubia 50K

#### other unknown Spreadtrum-based phones

Listed below are some unknown Spreadtrum-based phones that should work the same way as the ones just listed above, but we don't have any researchers on them to confirm or deny this rule:

- Africell Afriphone
- Altan K26
- iPRO Geniphone A22
- TECNO T901
- Viettel BKav C85
- Zantel Smarta

> Edit this list and add to it as needed.

### Using cache-injection (situation 3)

This situation is typical of Mediatek-based devices. The debug code does not work, let's check if [Fastboot](/development/adb) is available and if it is possible to flash the "cache" partition. If all goes well, use the ["cache injection" method](/install-omnisd/cache-injection), and we will get the Developer menu. This rule was tested and confirmed on:

- [Hape Online](/devices/mediatek-based)
- [Jazz Digit 4G](/devices/mediatek-based)
- [Sigma X-Style S3500 sKai](/devices/mediatek-based)

#### Other unknown Mediatek-based phones

Listed below are some unknown Mediatek-based phones that should work the same way as the ones just listed above, but we don't have any researchers on them to confirm or deny this rule:

- Africell Vida K242
- DIXON XK1
- GeoPhone T15
- Ghia KOX1
- HAMMER 5 Smart
- Lanix U340
- Orange Neva Link
- Telma Wi-Kif 4G +
- TNM Smart 4G
- Vodacom Smart Kitochi

Please, edit this page if you have any further information. It will help many other people in their choice.

If all of the situations seen so far have not been successful, your device is Debug-locked (situations 4 and 5).

### Using flashing tools (situation 4)

This situation is typical for devices that are no longer locked (see "situation 5"). The debug code does not work and Fastboot is not available even to flash the partitions. Check if we have other tools to flash the partitions. If yes, we can use the "cache injection" method, or the "manual jailbreak", and we will get the "developer" menu.

- [Alcatel A405DL](/devices/qualcomm-based)
- [Alcatel A406DL](/devices/qualcomm-based)
- [Alcatel Go Flip 3](/devices/alcatel-4052rcwz)
- [Alcatel SMARTFLIP](/devices/alcatel-4052rcwz)
- [CAT B35](/devices/qualcomm-based)
- [Jio Lyf F211S/F221S/F271I](/devices/jio-phone)
- [Jio Lyf F41T/F61F/F81E](/devices/jio-phone)
- [Jio Lyf F101K/LF-2401/2402](/devices/jio-phone)
- [Jio Phone 2 (Jio Lyf F300B)](/devices/jio-phone)
- [Maxcom MK241](/en/devices/Maxcom-MK241)

### ...but not for now: Debug-locked (situation 5)

The situation 5 includes all the devices in which the debug code does not work, Fastboot is not available and we do not even have the tools to perform the partition flash. Those interested in developing applications for KaiOS are advised to do not buy one of these phones:

All of the known locked phones are Qualcomm-based and sold exclusively in Europe (CAT, Doro and Maxcom) and the United States (Alcatel and Doro), however, with the right tools we would be able to bring them back to situation 4, (see above), unlocking them, as has already happened for CAT B35, Alcatel A405DL and Maxcom MK241. Although debugging is not possible, you can use a non-root "adb shell" on them. [Find out how to do on their common page](/devices/adb-no-debugging)

## Non-classifiable devices

### Unspecified chipset

Listed here are some devices whose chipset is not specified anywhere:

- Africell Vida K242
- Alpha B10 Flow
- Econet Atom 3G
- SPC Jasper
- Telkom Kenya T-Smart

To receive more support and report useful news and information about your device, please contact us. As always, your feedback will help many other people in their choice.

### Non-standard KaiOS

Some KaiOS phones are not sold as KaiOS phones, and or/feature modified versions of KaiOS. One example are the phones made by Alcatel for Greatcall/Lively, which feature custom versions of KaiOS. In this case these phones were targeted towards elderly Americans with large buttons and a custom OS.

- [Alcatel 4043S](/devices/Alcatel-4043s) (Greatcall Jitterbug Flip)
- [Alcatel 4053S](/devices/qualcomm-based) (Greatcall Lively Flip) (Some [attempts have been made to root it](https://groups.google.com/g/bananahackers/c/7yiTPlFDpV0))

### Unreleased KaiOS phones

Sometimes the official website of the manufacturer provides an idea and these phones really exist, but only in the form of prototypes to be presented on the stands of the main technology fairs, without the belief of being able to produce others in the future, perhaps for something better.

Sometimes to inflate the product portfolio on a site or fill blog pages with articles... as with many topics outside of technology, we easily come across fake news.

We know the shape of these devices and some articles, but they are not available. [Learn more on the page of KaiOS devices that you will never find on the market](/devices/unreleased-phones)

## External links

- [Official list of KaiOS devices on kaiostech.com](https://www.kaiostech.com/explore/devices/)
