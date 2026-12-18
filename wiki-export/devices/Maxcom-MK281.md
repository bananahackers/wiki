---
title: Maxcom MK281
published: true
date: "2021-09-21T14:09:30.463Z"
dateCreated: "2020-11-10T13:42:44.213Z"
authors:
  - Zagreous
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 67
  path: devices/Maxcom-MK281
  hash: "3afd96002fa55585d0c2dabf138004f24bbe0aa2"
---

> MaxCom provides classic phones for the home and office. For their latest classics series, they chose KaiOS to revamp their devices. They support 4G and wi-fi, as well as the KaiStore and all the apps that come with it. The MK241 will be a midrange model, while the MK281 will come with a better camera and bigger screen. --`KaiosTech.com`(https://www.kaiostech.com/explore/devices/)

<figure>
	<img src="/maxcom_mk281.jpg" {:height="441px" width="400px"}>
</figure>


The Maxcom MK281 was released mid 2020 by the polish company Maxcom. It comes with KaiOS 2.5.1.1. The phone is Spreadtrum based (sp9820e_2h10), even though the official Maxcom website claims it is Qualcomm based. Some of the software allegedly comes from the Alcatel 3088. It only comes in the black colour.

## Jailbreak and Temporary Root

It is best to use the W2D method to enable ADB and DevTools, since after using the `*#*#33284#*#*` and `*#*#0574#*#*` codes, you can only enable ADB debugging. For the Jailbreak it self use Wallace Toolbox, since priviliged factory reset WILL NOT work. If you want to root the device using Wallace Toolbox you have to install OmniBB or Wallace Spreadtrum because the MK281 doesn't come with busybox.

## Recovery Mode

The easiest way to access Recovery mode is via ADB. It allows you to boot, wipe data/cache partitions and apply updates from external storage, cache or ADB. There is no need to create a custom recovery, since the default recovery is the test-keys version. This allows for running scripts such as dumpall-spreadtrum.zip or 4bash.zip without any trouble. The recovery partition contains a 512 byte header that mostly contains empty bytes.

Fastboot mode can also be accessed via ADB.

## Secret Codes

 - `*#06#`: displays IMEI
 - `*#07#`: SAR information
 - `*#0606#`: displays MEID
 - `*#1923#`: Log Manager
 - `*#8888#`: KaiOS MMI Test
 - `*#9893#`: SW informatiom
 - `*#*#0000#*#*`: Testbox Tools/Engmode
 - `*#*#0574#*#*`: Log Manager
 - `*#*#2637643#*#*`: Testbox Tools/Engmode
 - `*#*#33284#*#*`: Beetle icon appears

## Codes That Exist But Don't Work
These codes exist within the firmware but don't do anything:

 - `*#23#`
 - `*#31#`
 - `*#33#`
 - `*#43#`
 - `*#2886#`
 - `*#8378269#`
 - `*133#`

## Stock Firmware
  
[KaiOS 2.5.1.1 - Firmware Version: kaios_2_5_pier_20190814_49_lite](https://www.mediafire.com/file/nlrrbq8vjro6asa/Stock_Rom_MK281.zip/file)
