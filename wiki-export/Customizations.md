---
title: Customization (legacy)
description: this page is currently under reconstruction and will be back soon
published: true
date: "2024-12-30T15:39:58.500Z"
dateCreated: "2020-10-30T14:07:21.173Z"
authors:
  - Farooq Karimi Zadeh
  - "Bùi Minh Đức"
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 37
  path: Customizations
  hash: "59def8ba15e4c37ee68c85b4e26422b248eaeae8"
---

## SAFE METHODS that do not block OTA updates

Feel free to customize your device as you want using these guides. In case of problems it will be possible to restore everything to the factory settings, since you will only touch the data partition.

### Temporary custom ROMs, automatically removable after updating

> [Video on Youtube](https://youtu.be/oviQ7zZD-Wg)
{.is-info}

Would you like to customize your stock ROM without loosing OTA updates? This guide is for you! Waiting for future improvements, we can customize our ROM by editing the `/data/local/webapps` folder and the `/data/local/permissions.sqlite` file more securely.

Learn more on the dedicated guide:
 - [Custom ROM](/customizations/custom-rom)

Here are all the customizations you can safely make on your device, choose the one that most interests you:

 - [Dark theme stock applications with more functionality](/devices/akeru-app-collection)
   
 - [Screenshots, Task manager and app minimize/close on Nokia 8110 4G](/devices/screenshots-taskmgr-app-minimize-close-on-nokia-8110)

 - [Uninstall pre-installed apps](/customizations/uninstalling-pre-installed-apps)

 - [Customize the shortcuts menu and Silent Mode](/customizations/customize-shortcuts)

 - [Change icon theme](/customizations/change-icon-theme)

 - [Clock alarms](/customizations/clock-alarms)

 - [Fix the keypad speed](/customizations/fix-the-keypad-speed)

 - [Startup sound](/customizations/startup-sound)

 - [Call recorder on KaiOS 2.5.2 and other newer devices](/customizations/call-recorder-on-kaios-2-5-2)

 - [Simple SIM & internet tweaks for Android that also work on KaiOS](/customizations/sim-internet-tweaks)
 
 - [Disable Text Input Method Toaster Notifications](/Customizations/Disable-Toasters)
 
 - [Change an App's Text Size](/Customizations/Change-Text-Size)
 
 - [Change the SMS Alert Tone](/Customizations/change-sms-alert-tone)
 - [Assigning a better contact app to right arrow key](/Customizations/assigning-fastcontact-to-arrowright-key-or-any-other-app)
 - [WhatsApp can run on old firmware, see how to patch stock versions](/customizations/whatsapps-can-work-on-old-firmwares)<sup>1</sup>
  
<sup>1</sup> This guide is for users with KaiOS versions lower than or equal to 2.5. It has been tested on Nokia 8110 4G up to firmware version 11, but with the addition of more recent APIs which should also concern the modification of the system partition for the correct functioning of the application. In this case, **[see the extreme guide on updating the APIs (API update)](/customizations/api-update)**.

## CHANGES THAT BREAK UPDATES

These methods will compromise the warranty, since the affected partitions are subject to the integrity test of the OTA update which, in case of detection not compliant with the preset standard, will not be installed. However, if you use [backups](/backup) of your partitions you can restore everything.

![de-jionize-8110.png](/de-jionize-8110.png){.align-center}

[Install firmware v17 (KaiOS 2.5.1) or GerdaOS (v13) on the Indian Nokia 8110 4G or "De-Jionize 8110"!](/customizations/de-jioize-8110)

---

 - [GerdaOS for Jio Phone F90M, the first fork of our best custom ROM](https://factopea.blogspot.com/2020/05/rom-ported-gerda-os-for-jio-f90m-ported.html) from https://factopea.blogspot.com
 
 - [Nokia 8110 ROM for Jio Phone F90M, with KaiOS 2.5.1 and KaiStore](https://factopea.blogspot.com/2020/05/nokia-stock-os-kaios-251-for-jio-f90m.html) from https://factopea.blogspot.com

**If you want to discover other news related to tools and custom ROMs on different variants of Jio Phone, click [here](/devices/jio-phone)**

 - [CUSTOM RECOVERY MODE: how to make and install it on KaiOS and Android](/root/recovery-mode)
 - [CUSTOM FIRMWARE: how to make and install it on KaiOS and Android](/root/custom-firmware)

 - [ADBlock, remove all annoying advertisements improving the network experience](/customizations/adblock)

 - [Add dictionary to text prediction](/customizations/dictionary)

 - [API update, allow your obsolete firmware to use newer applications](/customizations/api-update)

 - [SWAPFILE, increase the power of your RAM by adding virtual memory to double it](/guides/swapfile)

 - [Update Firmware Manually on every variant of the same model](/customizations/firmware-update)

> NOTE: Methods that require tampering with system and boot partitions require certainty, precision and awareness. Doing random experiments that go beyond what is written and listed on these pages is your full responsibility․ Use at your own risk any other alternative method to that described.
{.is-warning}
