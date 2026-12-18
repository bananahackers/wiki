---
title: Crosscall Core-S4
description: "A little startup guide for those who want to appropriate themselves more their Core-S4, as it is unrootable until now"
published: true
date: "2025-10-09T10:42:06.950Z"
dateCreated: "2022-09-19T13:08:58.611Z"
authors:
  - un_ours_blanc
  - cyan2048
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 114
  path: devices/crosscall-core-s4
  hash: "5e14db41ce617b60df35612d9c0f67de281402ed"
---

|     |     |
| --- | --- |
| **Crosscall Core-S4 (L740)** |     |
| Released | 21 September 2021 |
| Model | CH-51E |
| **Specifications** |     |
| SoC | MediaTek MT6731 (4 x 1.1 GHz Cortex-A53) |
| RAM | 512MB LPDDR2/3 |
| GPU | PowerVR GE8100 |
| Storage | 4GB (+ up to 64GB microSDHC card) |
| Network | -   2G GSM<br>-   3G UMTS<br>-   4G LTE Cat4: band 1, 3, 5, 7, 8, 20, 28<br>-   VoLTE/VoWiFi support<br>-   Single + microSD or Dual SIM (Nano-SIM, dual-standby) |
| Screen | 320 x 240 (167 PPI), 500 nits  <br>2.4 inches QVGA TFT LCD  <br>Corning Gozilla Glass 3 equipped |
| Bluetooth | 4.2 |
| Wi-Fi | 802.11b/g/n, Hotspot |
| Peripherals | -   GPS + GLONASS<br>-   IP68 dust/water resistant (up to 2m for 30 minutes)<br>-   MIL-STD-810H certified |
| Camera | Rear: 2MP, LED flash |
| Dimensions  <br>(H x W x D) | 140 x 62 x 14.4 (mm)  <br>5.5 x 2.4 x 0.6 (in) |
| Weight | 156.6g |
| Ports | -   microUSB charging & USB 2.0 data transferring port<br>-   3.5mm headphone jack |
| Battery | Non-removable Li-Po 2300mAh, 5W charging |
| **KaiOS info** |     |
| Version | KaiOS 2.5.3.2 |
| Build number | L1840.6.02.03.FR00 |

The **Crosscall Core-S4** is a french made feature phone that is made in seek of resistance and waterproofness. It has a Mediatek chip in it, what makes it not so easy to debug, and impossible to root by now. However, you can tweak it as is with a computer. We will show you here some tricks to perform in order to make it more yours.

First, lets set up your environment. Download the Palemoon browser [here](http://archive.palemoon.org/palemoon/...) and the android sdk platform tools [here](https://dl.google.com/android/reposit...). Now, open a windows command prompt, and type `cd [platform tools folder path]`

Then, go in your web browser on the phone, and go to [dorime.surge.sh](http://dorime.surge.sh/), and click on the dorime button. Now, you will be able to put your device into debug mode and enable ADB Tools

Plug your phone into your computer, and in the command prompt type : `adb forward tcp:6000 localfilesystem:/data/local/debugger-socket`

Now, your device is ready to be customized !

Several things you can do right now :

Uninstalling Google apps, KaiNews, Kaiweather or any app :   
Download the AppBuster app, go into WebIDE in Palemoon (Click the blue Pale moon field on the top left corner, go to Developer tools and WebIDE), click on the “connect to remote runtime”, and you should now see a blue “Remote runtime” writing on the top right corner of the display. Now, click the “add packaged project” button and select the folder that contains the manifest.webapp file. Now click to the play button on the top of the screen, and the app should be installed. Open it on your phone, select the apps you want to throw away, and click to the soft right key. Then, reboot your phone.

Changing the launcher app :
