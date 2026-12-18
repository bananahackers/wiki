---
title: Connecting and transferring files between KaiOS and macOS
published: false
date: "2026-04-14T08:07:29.206Z"
dateCreated: "2026-04-08T14:36:36.131Z"
authors:
  - "Bùi Minh Đức"
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 173
  path: backup/connecting-and-transferring-files-between-kaios-and-macos
  hash: d01c1ae06930d632a6303205ca6053c8aff72692
---

KaiOS devices use Media Transfer Protocol (MTP) to connect and transfer files to and from computers. Compared to other storage protocols like USB Mass Storage, where devices are mounted as external drives, MTP works by masking them as virtual filesystems and communicating in files and folders, rather than byte blocks that form a data structure.

macOS doesn’t have the capability to mount MTP-based devices as virtual filesystems in Finder, although it has PTP support in the built-in Image Capture application. To view and move files between your KaiOS device and a Mac, you have to use Bluetooth or third-party programs such as Google’s Android File Transfer.

## Via Media Transfer Protocol (MTP)
### Google's Android File Transfer (macOS 10.7 to macOS 27)

Before deprecating and removing the tool from its website in favour of Quick Share, Google developed and published a free macOS application called Android File Transfer. It allows Mac computers to access the internal storage of Android devices and manage or copy files between them over a USB cable. You can also use this application with KaiOS devices.

> Android File Transfer was exclusively compiled for x86_64 and Google never made it compatible with the aarch64 architecture found on Apple Silicon Macs. Apple will soon [no longer include the Rosetta 2 translation layer](https://developer.apple.com/documentation/apple-silicon/about-the-rosetta-translation-environment) in macOS, which ceases the operation of this app. Apple Silicon Mac users on macOS 28 onwards should look into the alternative options below.
{.is-info}

Currently, the application is still available on Google's servers and can be downloaded by going to:

- [Download AndroidFileTransfer.dmg from dl.google.com](https://dl.google.com/dl/androidjumper/mtp/current/AndroidFileTransfer.dmg)
- [Backup download from Internet Archive](https://archive.org/details/android-file-transfer_202406)

Or, if you have Homebrew installed, type and run this command in Terminal:

```sh
brew install --cask android-file-transfer
```

Open the `AndroidFileTransfer.dmg` file you've just downloaded and install Android File Transfer by dragging the application icon to the Applications folder. On your KaiOS device, open Settings, Storage and turn on USB Storage, then connect to your Mac with a USB cable.

![Screenshot of the Android File Transfer disk image window on macOS, showing the application icon and an arrow pointing to a shortcut of the Applications folder](/backup/android-file-transfer-1.jpg "Image credit: Adam Doud/Android Central")

Then, open the extracted application, and press Allow when Gatekeeper verifies the app and asks if you want to open it. 

You should now be able to view files on your phone in the dedicated file browser, and move files from or to the phone by dragging the files (or folders) away or into the Android File Transfer window.

You can switch between the phone's internal storage and the SD card by clicking the title of the window.

> Note that Google Drive or the macOS Preview app, when opened, may interfere with how Android File Transfer detects your device. If you're stuck at "No Android devices found", try quitting the aforementioned apps and try again.
{.is-warning}

### OpenMTP

OpenMTP is a free, open-source application for browsing and transferring files between macOS and devices connected via MTP. It has been ported to Apple Silicon Macs and serves as a modern alternative to Android File Transfer.

Source code for OpenMTP is available on GitHub at <https://github.com/ganeshrvel/openmtp>.

Download the Intel or Apple Silicon version corresponding to your machine on the OpenMTP homepage. Open the file you downloaded and drag the OpenMTP application icon to the Applications shortcut folder.

On your KaiOS device, open Settings, Storage and turn on USB Storage, then connect to your Mac with a USB cable.

## Via Bluetooth

If you cannot get Android File Transfer or OpenMTP to work, or if you don't have a USB cable nearby, you can share files, contacts and other media over Bluetooth.

By default, KaiOS doesn't have the capability to browse files on your Mac over Bluetooth.

## {.tabset}
### macOS 13 Ventura and later

On macOS Ventura and later, open System Settings, navigate to General, Sharing, and turn on the Bluetooth Sharing feature under the Accessories & Internet section. Selecting the Info button next to the toggle opens a dialog, where you can choose the destination folder to save received files to.

![Screenshot of the Bluetooth Sharing options in the System Settings window, including a toggle for turning on the feature and a destination folder selector](/backup/bluetooth-1.png)

If you have yet to pair your KaiOS device to the Mac, click the Bluetooth Settings... button to be redirected to the Bluetooth settings, or navigate to the Bluetooth settings in the left sidebar. Your Mac should automatically detect all visible Bluetooth devices available for pairing.

On your KaiOS device, open Settings, Network & Connectivity, Bluetooth, turn on Bluetooth and set its visibility to all devices. Proceed to pair when you see your phone's name in the Bluetooth device list on your Mac.

To share over Bluetooth, select the file(s) you want to share. For example:

- to share an image or a video in the Gallery or Video app, while you're in the preview grid, move the highlight to that image or video, then select Options, Share, Bluetooth;
- to share multiple images or videos, select Options, Select multiple, choose those that you want to send, then select Options, Share, and select Bluetooth in the option menu;

Choose the paired Mac in the device list, and confirm the file transfer request on the Mac when prompted.

### macOS 12 Monterey and prior versions

On macOS Monterey and prior versions, open System Preferences, then click Sharing, find the Bluetooth Sharing option and tick the checkbox to turn the feature on. When highlighting this option, related settings are shown to the right, where you can choose the folder location to save received files to.

If you have yet to pair your KaiOS device to the Mac, click the Open Bluetooth Preferences... button to be redirected to the Bluetooth settings, or navigate to the Bluetooth settings on System Preferences homepage. Your Mac should automatically detect all visible Bluetooth devices available for pairing.

On your KaiOS device, open Settings, Network & Connectivity, Bluetooth, turn on Bluetooth and set its visibility to all devices. Proceed to pair when you see your phone's name in the Bluetooth device list on your Mac.

## Via Android Debug Bridge (ADB)

To copy files from your device to the computer:

```shell
adb pull /storage/emulated/0/[path/to/file]
```

```shell
adb push [path/to/file] /storage/emulated/0/[destination/folder]
```

## See also

- [Media Transfer Protocol](https://en.wikipedia.org/wiki/Media_Transfer_Protocol) on Wikipedia (English)

  MTP was originally developed by Microsoft for Windows Media Player, and saw adoption on Android devices in 2011 with the release of Android 4.0 Ice Cream Sandwich. Because MTP acts as an abstraction layer, on the one hand, the host device doesn’t need to expose a separate compatibility filesystem for the client. It allows the host to remain in full control of its filesystem, and eliminates the risk of file corruption if the device is unplugged while writing.

  On the other hand, due to its nature, file recovery cannot be done over MTP, and only one file transfer operation can occur at a time. Many systems also don’t mount MTP-based devices as drives and assign drive letters to them.
  
- [USB Mass Storage](https://en.wikipedia.org/wiki/USB_mass_storage_device_class) on Wikipedia (English)
- [Using MTP on macOS with Node.js](https://gerritniezen.com/using-mtp-on-macos-with-node-js) by Gerrit Niezen
