---
title: "Back up or restore data, settings and device partitions"
description: "In case something bad happens, you should always have a plan B."
published: true
date: "2026-04-08T16:15:34.810Z"
dateCreated: "2024-12-30T15:39:50.111Z"
authors:
  - "Bùi Minh Đức"
tags:
  - sms
  - storage
locale: en
wikijs:
  id: 152
  path: backup
---

Before attempting any modifications on your KaiOS device, you should always back up your personal data, and/or the operating system itself; especially if you’re using it as a daily driver.

In this section, you will find some guides and tools that may help you navigate and obtain a copy of your data, device settings, or entire partitions in case of any problems with your KaiOS devices. Depending on your need, the scope of a backup can vary between:

- your files, messages, contacts and any saved media;
- device partitions, in case you want to format or replace with custom images.

With Wallace and ADBroot, we can easily extract or restore everything simply using a command from the device shell.

- [Connecting and transferring files between KaiOS and macOS](/backup/connecting-and-transferring-files-between-kaios-and-macos)

  Send and receive files between the phone’s internal storage and a Mac over MTP, Bluetooth or through ADB commands.

- [Copy data and settings](/backup/data-and-configurations)

  Back up your files and device settings.

- [Dump partition images](/backup/dump-all-partitions)

  You can view a list of typical partitions on KaiOS devices [here](/backup/list-of-partitions).

- [Restore from partition images using custom recovery](/backup/repair-everything)

  Restore the device from partition images.

---

- To export your contacts using the built-in Contacts app, go to *Contacts, Options, Settings, Export contacts*. The Contacts app allow you to: save a CSV file on your SD card, send the contacts via Bluetooth, or upload via Web services such as Google and Outlook.
  - Third-party apps are also available, such as [PhoneCopy](https://www.kaiostech.com/store/apps/?bundle_id=com.phonecopy.phonecopy) in KaiStore, D3SXX’s [kaios-backup](https://github.com/D3SXX/kaios-backup), and Fiachra1993’s [kaios-sms-backup](https://github.com/Fiachra1993/kaios-sms-backup).
- The built-in Calendar app allows syncing events through Google, ActiveSync or CalDAV accounts. strukturart’s [greg](https://www.kaiostech.com/store/apps/?bundle_id=kaios.app.greg) in KaiStore also allows syncing events with Nextcloud.
- Each note in the Notes app can be shared via SMS, Bluetooth or Email.
- Images and videos taken via the Camera app are stored under `DCIM`. Voice recordings are stored in the `audio` folder.
  - You can change where to save files by going to *Settings, Storage, Default media location*.
