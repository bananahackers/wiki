---
title: Nokia 8000 4G (nokia-sparkler)
published: false
date: "2025-08-30T17:15:38.572Z"
dateCreated: "2025-08-30T12:48:14.739Z"
authors:
  - "Bùi Minh Đức"
tags:
  - nokia
  - qualcomm
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 169
  path: devices/nokia/nokia-sparkler
  hash: "534f4b60896553d5734a03ad2effa3d66cf423ad"
---

## Special boot modes

Exit these modes by removing and re-inserting the battery, or by following the instruction for each mode.

### Recovery mode

Press and hold the Power button on the top of the phone and the <kbd>*</kbd> key while the phone is powered off, or type and run `adb reboot recovery` while the phone is in debugging mode and connected to a computer. Use D-Pad Up and Down keys to move between options, and press the Power button on the top (not the <kbd>OK</kbd> key) to select.

Default KaiOS Recovery interface allows you to: factory reset the phone and start fresh by wiping `/userdata` and `/cache`, view boot and kernel logs should the operating system fails to start, and install patches with `adb sideload` or from the SD card. Using EDL mode, you can replace the default recovery interface with a custom one for more features, such as executing ADB commands.

To exit, use D-Pad Up and Down to highlight the `Reboot system now` option, then press the top Power button to select.

**hint**: `/recovery` partition has the same size as `/boot` (32.0 MB/32,768 KB), meaning it is possible to replace `/recovery` with a copy of `/boot` for booting into KaiOS, and reserve `/boot` for a custom bootloader to boot into other operating systems such as postmarketOS.

### Fastboot mode

`fastbootd` is part of the Android bootloader. It allows you to write system partitions in situations where your phone cannot boot normally, or run `fastboot oem` commands to e.g. unlock the bootloader to flash custom ROMs.

On the Nokia 8000 4G, Fastboot mode is only accessible and will automatically kick in when both `/boot` and `/recovery` are corrupted; to boot into it, use `dd` to wipe both partitions with zeroes. In this mode, the phone only shows the first still of the boot splash: the white Nokia logo on a black background.

From here, to interact with the `fastbootd` interface, you need to connect your phone with an USB cable, and use the `fastboot` CLI tool on your computer:

* On macOS and Linux, `fastboot` should be included in the `android-tools` package, which you can install from Homebrew or from your operating system's package manager;
* On Windows, you can get `fastboot` from the [Android SDK Platform Tools package](https://dl.google.com/android/repository/platform-tools-latest-windows.zip); you may also need to download and install [Google's generic driver](https://dl.google.com/android/repository/usb_driver_r13-windows.zip) for your computer to detect your phone in Fastboot mode (right-click the `android_winusb.inf` file and click Install; requires admin rights).

  Alternatively, open Device Manager (`devmgmt.msc`) and look for an `Android` device with an exclamation mark, right click and select Install Driver..., Browse my computer for drivers, Let me pick from a list of device drivers on my computer, Have Disk... and select the INF file.
  
  Once the driver is installed, you should see your phone in the list as `Android Bootloader Interface`.
  
To exit, run `fastboot reboot` while the phone is connected to the computer.

For a list of commands commonly found in the Fastboot interface, see the [Android/Fastboot entry on Gentoo Linux Wiki](https://wiki.gentoo.org/wiki/Android/Fastboot). Note that not all commands can be used on the 8000 4G.

### EDL mode

Press and hold the Power button on the top of the phone and both the <kbd>*</kbd> and <kbd>#</kbd> keys until the phone vibrates, or type and run `adb reboot edl` while the phone is in debugging mode and connected to a computer. Boots into a black screen.

In this mode, you can read and overwrite the partition table over Qualcomm's proprietary Sahara/Firehose (QD-9008) diagnostic protocol. Interacting with the phone in this mode requires a digitally-signed MBN/ELF programmer file specifically made for the device, and a middle-man program such as QFIL or `edl.py`.

You can find the instruction to set up and use EDL mode in [a separate Wiki entry](/guides/boot/edl).

---

## Device specifications {.small-caps}

* **Released**: 13th November 2020
* **Model**: TA-1286, TA-1287, TA-1291, TA-1294, TA-1307, TA-1324
* **SoC**: Qualcomm MSM8909 Snapdragon 210 (4 &times; 1.1GHz Cortex-A7)
* **RAM**: 512MB LPDDR3
* **GPU**: Adreno 304
* **Storage**: 4GB eMMC 4.5 (+ up to 32GB microSDHC card)
* **Network**: 2G GSM, 3G UMTS, 4G LTE Cat4 150/50Mbps; supports VoLTE and VoWiFi
  * EU (except East Ukraine, Azerbaijan, Georgia), APAC: band 1, 3, 5, 7, 8, 20
  * HK, Macau, MENA, CN, Nigeria, Tanzania: band 1, 3, 5, 7, 8, 20, 28, 38, 39, 40, 41
  * ROW: band 1, 3, 5, 7, 8, 20, 28, 38, 40
* **SIM**: Single or Dual SIM (Nano-SIM, dual-standby)
* **Screen**: 320 &times; 240 @ 167 PPI; 2.4-in QVGA TFT LCD, 16M colours (24-bit)
* **Bluetooth**: 4.0, A2DP, LE
* **Wi-Fi**: 802.11b/g/n, 2.4GHz, Hotspot (up to 8 devices)
* **Peripherals**: GPS &amp; GLONASS
* **Cameras**:
  * Rear: 2MP with fixed focus, LED flash
* **Dimensions**: 132.2 &times; 56.5 &times; 12.3 (mm) / 5.20 &times; 2.22 &times; 0.48 (in)
* **Weight**: With battery: 107.9g (3.81oz)
* **Ports**:
	* microUSB 2.0 charging &amp; data transferring port
	* 3.5mm headphone jack
* **Battery**: Removable Li-Ion 1500mAh (BL-4XL), 5W wired charging (up to 25 days of 4G standby advertised)
* **KaiOS version**: KaiOS 2.5.4 (CN: KaiOS 2.5.4.1)
* **Kernel version**: 4.9
* **WhatsApp VoIP**: Supported (12.00.17.01 onwards)
* **Build numbers**: 10.00.17.01, 12.00.17.01, 13.01.17.05 (CN), 20.00.17.01, 30.00.17.01
