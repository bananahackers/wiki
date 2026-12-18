---
title: Backup
description: Push the button. Not your luck.
published: true
date: "2024-12-30T15:24:26.575Z"
dateCreated: "2020-10-29T22:26:22.146Z"
authors:
  - Farooq Karimi Zadeh
  - cyan2048
tags:
  - partition
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 2
  path: archive/backup
  hash: ec33cc79b32abf6ffafc2a6976ef1aa52fabd246
---

---
- To export your contacts using the built-in Contacts app, go to `Contacts > Options > Settings > Export contacts`. The Contacts app allow you to: save a CSV file on your SD card, send the contacts via Bluetooth, or upload via Web services such as Google and Outlook.
  - Third-party apps are also available, such as [PhoneCopy in the KaiStore](https://www.kaiostech.com/store/apps/?bundle_id=com.phonecopy.phonecopy), D3SXX's [kaios-backup](https://github.com/D3SXX/kaios-backup), and Fiachra1993's [kaios-sms-backup](https://github.com/Fiachra1993/kaios-sms-backup).
- The built-in Calendar app allows syncing events through Google, ActiveSync or CalDAV accounts. strukturart's [greg in the KaiStore](https://www.kaiostech.com/store/apps/?bundle_id=kaios.app.greg) also allows syncing events with Nextcloud.
- Each note in the Notes app can be shared via SMS, Bluetooth or Email.
- Images and videos taken via the Camera app are stored under `DCIM`.  Voice recordings are stored in the `audio` folder.
  - You can change where to save files by going to `Settings > Storage > Default media location`.
  
---

[Backup / Restore your KaiOS phone - all YouTube videos](https://www.youtube.com/playlist?list=PLrmJqZiRHC9ObK5mmthIBTFled-wrSz9Q)

In this section you will find useful tools and guides that will orient you between the exact partitions and the locations to save in case of problems with your KaiOS (or Android) device. A backup can be offered in two ways, depending on your needs:

 - Take only the files you need, so that if your device is formatted, you can get your configurations back, including messages, contacts and saved media;
 - Copy one or more partitions. This takes up more space on the SD card or on the computer. Typically this method is required if you want to format entire partitions.
 
Now that we have [temporary root apps like Wallace and ADBroot](/root/), running them we can easily extract or restore everything simply using a command from the shell.

 - [Only data and settings](data-and-configurations)
 - [Dump all partitions](dump-all-partitions)
 - [List of partitions](list-of-partitions)
 - [Repair everything (using  Custom Recovery Mode)](repair-everything)
