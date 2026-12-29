---
title: OmniSD (deprecated)
published: true
date: "2024-06-09T18:36:29.659Z"
dateCreated: "2020-10-30T06:37:15.630Z"
authors:
  - Farooq Karimi Zadeh
  - "Bùi Minh Đức"
tags:
  - jailbreak
locale: en
wikijs:
  id: 29
  path: guides/omnisd
---

# OmniSD is now deprecated

> Starting with KaiOS 2.5.2.2, as part of a major security update, the `navigator.mozApps.mgmt.import` Firefox OS API, on which OmniSD, Wallace Toolbox and other Gerda-related apps rely to install apps from outside sources has now been removed. **OmniSD now no longer works on those versions.** In other words, you cannot use OmniSD to directly install apps on KaiOS phones anymore.
> 
> As such, this and other related pages are no longer relevant and have been archived for usage on older versions. Luxferre, OmniSD's original developer, has been working on making an improved version of OmniSD, but so far no progress has been announced.
> 
> For now, the only supported methods to sideload and debug third-party apps on [debug-enabled KaiOS devices](/devices) are [WebIDE](/development/webide) on KaiOS 2.5 and [appscmd](https://developer.kaiostech.com/docs/sfp-3.0/getting-started/env-setup/os-env-setup) on KaiOS 3.
{.is-warning}

---

This page will explain everything you need to know about installing third-party applications on KaiOS. "Install OmniSD" is an introductory guide on the purpose and usefulness of the Jailbreak of all KaiOS devices, and focused on the safest methods ([Official jailbreak](/install-omnisd/official-jailbreak) and [Cache injection](/install-omnisd/cache-injection)), aimed at not interrupting official updates.

## How to install any app on KaiOS / Firefox OS normally?

> [Related video on Youtube](https://youtu.be/IVKY-XY0Hac)
{.is-info}

The sideload is the process of transferring files between two local devices, in particular between a computer and a mobile device. On Firefox OS it was a natural property, and it can be done using [ADB](/development/adb-and-fastboot) and [DevTools](/development/webide) also on more KaiOS devices ([source](https://developer.kaiostech.com/getting-started/env-setup/os-env-setup)). The [installation of OmniSD](/install-omnisd/official-jailbreak) is a classic example.

Many devices can sideload third-party apps, but other devices require special patches ([check the list](/devices)). Let's start by seeing how to sideload naturally, before moving on to jailbreak.

### Requirements

1.  [Debug mode](/development/debug-mode), your [device](/devices) must be able to do
this. Normally it is sufficient to dial the debug code `*#*#33284#*#*`(on Qualcomm), or in addition `*#*#0574#*#*` (on Spreadtrum) to enable the USB debugging.
    
2. [ADB](/development/adb-and-fastboot), a versatile command-line tool that allows you to communicate with a KaiOS device(or an Android one).
    
3. [WebIDE](/development/webide), the most common and complete of development tools. Choose an old version of Firefox (59 or earlier), Pale Moon (28.6.1 or earlier), Waterfox Classic, or use the official KaiOS emulator (KaiOSRT). Alternatively to WebIDE you can use other command line development tools like [Gdeploy](https://gitlab.com/suborg/gdeploy) which uses NodeJS, or [XPCshell](https://github.com/jkelol111/make-kaios-install), an XPConnect-enabled JavaScript Shell that lets you run JavaScript code. If you also want to take screenshots from your device through command line see [kaiscr.py](/development/screen-mirroring).
    
### Proceedings

1. Enable the debug mode on your device.

2. Connect the device to the PC using a USB cable.
    
3. Open WebIDE and connect to the "Remote runtime" (this should work on the official Kaiostr emulator), if not seen, start the `adb forward tcp:6000 localfilesystem:/data/local/debugger-socket` command and click again on "Remote runtime". If an error message about build date mismatch appears, you can safely ignore it. If the connection doesn't work, try rebooting the phone, running the `adb forward` command and connecting again.

4. Select the application's folder in the "Open packaged app" button of WebIDE.

5. With the triangular "Play button" at the top center of WebIDE, the app will be installed on your phone.

## Jailbreak on KaiOS: all you need to know

### Difference between "normal sideload" and "Jailbreak"

The official jailbreak method differs from the normal sideload only in the fact that, after step 5, a "privileged factory reset" is required directly from the jailbreak application that we will install (OmniSD, [Wallace](/root/temporary-root) or [Wallace-Toolbox](/root/temporary-root)) by pressing the <kbd>#</kbd> key from it, in order to automatically activate all the "Developer" options. After the reset, you will need to repeat the whole procedure if you want to use these applications for a different use (sideload without PC or root permissions).

### Difference between "Jailbreak" and "Root"

 - **Jailbreak** is a process that enables the development menu and allows installing third-party apps.
    
 - **Rooting** is a process that allows root-level of [ADB](/development/adb-and-fastboot) console access (for more info visit the [Root](/root)" section).

### Privileged mode

The privileged mode, as the word itself says, is a boot mode in which the user has full control over the development tools and hidden components of the device, such as the "Developer" menu in the "Settings" app, you can also debug on the pre-installed applications and access the "Device Preferences" from WebIDE.

This mode still allows you to obtain updates, and can be removed simply by performing a normal factory reset from the Settings app or from Recovery mode.

#### Using WebIDE on a device in "normal mode"
![webide-in-normal-mode.png](/webide-in-normal-mode.png)
#### Using WebIDE on a device in "Privileged mode"
![webide-in-privileged-mode.png](/webide-in-privileged-mode.png)

### Developer menu

The "Developer" menu allows you to [debug on a device](/development/debug-mode), in addition to accessing [ADB](/development/adb-and-fastboot) and [DevTools](/development/webide), as well as various other utilities that can be consulted [here](https://developer.mozilla.org/en-US/docs/Archive/B2GOS/Debugging/Developersettings). It is hidden inside the "Settings" app, and is visible only when the device is in "privileged mode".

### How jailbreak works on KaiOS (diagram)

> [Related video on Youtube](https://youtu.be/WKZ4gFiO8a0)
{.is-info}

After two years of research, we have finally come to a precise pattern on how jailbreak works on different KaiOS devices. The approach is based on the type of processor used on the device, Qualcomm, Spreadtrum or Mediatek. Thanks to this study, [we managed to jailbreak many different KaiOS devices](/devices). This diagram is provided by Luxferre, and here the five situations:

![kaios-jailbreak-diagram.jpg](/kaios-jailbreak-diagram.jpg)

* SITUATION 1, typical of Qualcomm-based devices. If the code `*#*#33284#*#*` needed for debugging works, we must verify if we have access to ADB and WebIDE. If all goes well we can use OmniSD or Wallace Toolbox to get the jailbreak.
    
* SITUATION 2, typical of Spreadtrum-based devices. If the code `*#*#33284#*#*` needed for debugging works, we must verify if we have access to ADB and WebIDE. If the result is negative, enable debugging using the code `*#*#0574#*#*` and retry the access to ADB and WebIDE. If all goes well we can use Wallace-toolbox to get the jailbreak.
    
* SITUATION 3, typical of Mediatek-based devices. The debug code does not work, let's check if Fastboot is available. If we have it, let check if it is possible to flash the "cache" partition. If all goes well, use the so-called "cache injection" method, and we will get the "Developer" menu.
    

* SITUATION 4, typical for all the locked devices. The debug code does not work and Fastboot is not available even to flash the partitions. Let's check if we have other tools to flash the partitions. If yes, we can use the "cache injection" method, and we will get the "Developer" menu.
    
* SITUATION 5. The debug code does not work, Fastboot is not available and we don't even have tools to flash the partitions. Jailbreak is not possible yet.

As you can see, [not all KaiOS devices have the same possibilities](/devices). To help users better understand which installation method is more suitable, have classified KaiOS devices. Learn more in [Devices](/devices) section.

### W2D: Enable the Developer menu from the browser

> [Related video on Youtube](https://youtu.be/p-LC7ZIeAVw)
{.is-info}

This new method was born on Discord from an idea of **Luxferre and Tbrrss** on September 22, 2020 and is ideal for temporarily bringing up the Developer menu, so that you can enable easily ADB and DevTools.

This is probably the easiest and most versatile way of jailbreaking most existing KaiOS-based phones. We decided to call it **W2D** (**web-to-dev**) because it's based on the hidden but totally official (as confirmed by Fabrice, KaiOS architect) fact that **MozActivity** class is visible from the browser context.

It just calls a hidden activity in the Settings app that opens the developer menu directly:

```js
new MozActivity({name: "configure",
                 data: {target: "device",
                        section: "developer"}})
```

As for usage, it's very simple for most KaiOS phones:

1.  Go to **https://w2d.bananahackers.net** from the phone's browser and click "Launch Developer menu". Alternativelly use **https://dorime.surge.sh/** and click on the "DORIME 2" button, in both cases this will open the hidden Developer Menu;
    
2. Enable first ADB, then "ADB & DevTools" in the Debugger menu item. Check that the bug icon appears in the panel;

3. Ensure that [ADB](/development/adb-and-fastboot) and [WebIDE](/development/webide) connection works, connect via WebIDE or gdeploy and install [Wallace Toolbox version 0.0.5 or higher](/install-omnisd/cache-injection) or [OmniSD](/install-omnisd/official-jailbreak);

4. Using Wallace Toolbox, just select <kbd>#</kbd> key ("Enable developer menu") and reboot the phone when prompted, or perform a privileged factory reset using OmniSD;

5. After reboot, ensure that the Developer menu is still present in the Settings > Device and you can connect to the phone in privileged mode.

NOTE that for the [Doro-branded KaiOS devices](/devices/doro-706070507070), all installation can currently only be done in FFBM mode because of the way ADB server is launched there.


## What is OmniSD and why it is so important?

> [Related video on Youtube](https://youtu.be/uOiJLyz9T2Y)
{.is-info}

OmniSD is a third-party application for KaiOS, [developed by Luxferre in August 2018](http://omnijb.831337.xyz/), and like other applications it is written in HTML, JavaScript and CSS. The weight of the installation is approximately 58 kilobytes. You can download the standalone OmniSD package from [here](https://groups.google.com/group/bananahackers/attach/21a2c79eb6524/OmniSD.zip?part=0.2&authuser=0) (alternative links: [1](https://cloud.disroot.org/s/QTC5oM4tZ9rWpAZ) and [2](http://storage.minetest.ir/storage/download?name=OmniSD.zip)).

OmniSD detects packaged applications in zip format present in the "downloads" or the "apps" folder of the sd card or the internal memory to then install them ([**jailbreak**](/install-omnisd/official-jailbreak)).

Another feature of this application is the ability to get a "Privileged Factory Reset" by pressing the <kbd>#</kbd> key while the app is running. This enable the "Developer" menu within the "Settings" application on the system, allowing the user to access [ADB](/development/adb-and-fastboot) and [DevTools](/development/webide) directly from the menu.

OmniSD accepts app packages in the .zip format. An archive must contain three files:

1. `application.zip` file (with the actual WebIDE-compatible KaiOS/FFOS app).
    
2. `update.webapp` file (can be empty but must be present).
    
3. `metadata.json` file in the following format:

```{"version": 1, "manifestURL": "app://[your_app_id]/manifest.webapp"}```

where `[your_app_id]` has to be replaced with the actual ID (origin) of your app registered in the manifest, and manifest.webapp has to be renamed if it's called differently in the application.zip archive. Other than that, the application structure in application.zip must match the general KaiOS and Firefox OS app structure. Learn more here:

 - [Your first app](/development/your-first-app)

### Other applications similar to OmniSD

Luxferre has created various projects, including a custom privacy-oriented ROM (GerdaOS) and a real library of extensions and various tools for KaiOS. Here are some applications developed by him, containing some features in common with OmniSD:

 - [GerdaOS File Manager](/install-omnisd/gerda-filespkggab), a modified version of the stock File Manager for KaiOS, that installs omnisd packages by not limiting itself to the "download" and "app" folders, unlike OmniSD.
    
 - [Wallace](/root/temporary-root) (see [Temporary Root](/root/temporary-root)) is an application that enables root privileges and can perform "privileged reset". A classic version, a light version (without adbd binary file) and an optimized version for devices with Spreadtrum chipset are available for this app.
    
 - [Wallace-Toolbox](/root/temporary-root) is the evolution of Wallace, which includes the same functions and various tools, such as the call recorder (KaiOS 2.5.2) and an IMEI "repairman".

## Best safe Jailbreak methods

A safe jailbreak method consists in working exclusively on `/cache` or `/userdata`, the only two dynamic partitions, subject to various changes and events due to the use of the user from the first start. If these partitions are damaged, simply perform a factory reset to restore everything (when you perform "wipe data / factory reset" from recovery mode you are cleaning both `/cache` and `/userdata`).

 - [Official jailbreak](/install-omnisd/official-jailbreak), perform a "privileged factory reset" using OmniSD

 - [Cache injection](/install-omnisd/cache-injection), the best method (without OmniSD)

 - [Manual jailbreak](/install-omnisd/enable-adb-devtools), enable ADB & DevTools on the /data partition (without OmniSD)

- [Manual data patch](/install-omnisd/manual-data-patch), put OmniSD directly on the `/data` partition.

## Extreme and unsafe jailbreak method

> This method modifies the `/system` partition, thus stopping OTA updates. USE AT YOUR OWN RISK.
{.is-warning}

Also known as [Omnijb-final.zip](/install-omnisd/extreme-jailbreak) or [Smith.zip](/install-omnisd/extreme-jailbreak) , the extreme method means stopping updates permanently. This guide is obsolete, not recommended and for educational purposes only! **Use at your own risk!**

## See also
 - [Gerda Files/PKG/GAB](/install-omnisd/gerda-filespkggab): Install OmniSD packages from the file manager.
