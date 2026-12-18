---
title: Maxcom MK241
published: true
date: "2021-07-18T16:50:18.290Z"
dateCreated: "2021-01-03T18:28:45.705Z"
authors:
  - Zagreous
  - Cyan
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 73
  path: devices/Maxcom-MK241
  hash: "0ab3b880ada872448c9c3516d49614f4e9431754"
---

> MaxCom provides classic phones for the home and office. For their latest classics series, they chose KaiOS to revamp their devices. They support 4G and wi-fi, as well as the KaiStore and all the apps that come with it. The MK241 will be a midrange model, while the MK281 will come with a better camera and bigger screen. --`KaiosTech.com`(https://www.kaiostech.com/explore/devices/)

<figure>
	<img src="/maxcom_mk241.png" {:height="441px" width="400px"}>
</figure>


The Maxcom MK241 was released December 2018 by the polish company Maxcom. It comes with KaiOS 2.5 but can be immediately updated to 2.5.1. The phone is Qualcomm based (MSM8909) and only comes in the black colour.


## Jailbreak and Temporary Root

This phone was for a very long time considered to be a locked device,  there was no way to interact with it via ADB.  Luckily the firehose loader compatibe with most Nokia phones [(0x000940e100420050)](https://edl.bananahackers.net/) is also compatible with the MK241 so EDL is still available. There are two ways to go about the jailbreak: [Manual Data Patch](/install-omnisd/manual-data-patch) (safe) and Manual Boot Patch (loss of updates). To enter EDL mode use an EDL cable, since the keypad shortcut has not been found yet. You can download the custom data and boot partitions [here](https://www.mediafire.com/file/1ocpkyl0ce7c5k4/MK241_Patch.rar/file) or perform the patches yourself. To enable ADB it is necessary to flash a custom boot which disables official updates, this can be easily reversed however by keeping a backup of the stock boot and flashing it when needed.

After flashing the custom boot rooting can be done with Wallace Toolbox.


## Boot modes

### Recovery mode

The recovery menu can be accessed with the "adb reboot recovery" command. It allows you to install patches from both sideload interface and SD card, view recovery logs, wipe data and cache partitions, reboot to bootloader and mount /system. If you want to access all of these features, you have to make and flash a custom recovery.

### EDL mode

EDL mode is a Qualcomm-specific "emergency download" mode that can be entered by using an EDL cable or with the "adb reboot edl" command.

### Fastboot mode
Fastboot mode can be accesed with the "adb reboot bootloader" command or via the "reboot to bootloader" option in recovery mode.


## Secret Codes

 - `*#06#`: displays IMEI
 - `*#07#`: SAR information
 - `*#2886#`: KaiOS MMI Test
 - `*#0606#`: Displays MEID (just zeros)
 - `*#8378269#`: Testbox Tools
 - `*#*#0574#*#*`: Log Manager
 - `*#*#33284#*#*`: Enable ADB and Debug (after flashing custom boot)
 - `*#*#2637643#*#*`: Testbox Tools

## Codes That Exist But Don't Work
These codes don't do anything:

 - `*99#`
 - `*123#`
 - `*133#`
 - `*#31#`
 - `*#33#`
 - `*#43#`

## Stock Firmware
  
[KaiOS 2.5.1 - Firmware Version: LTE_D0208120_190426_](https://www.mediafire.com/file/zv5s7ff3cxi1li8/Stock_Rom_MK241.rar/file)
