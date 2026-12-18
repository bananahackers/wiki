---
title: Backup to restore system partition
description: Make a backup of your system partition so that you can restore it back to stock ROM with a custom recovery
published: true
date: "2024-07-23T06:48:06.903Z"
dateCreated: "2020-10-30T18:49:11.590Z"
authors:
  - Farooq Karimi Zadeh
  - "4Omin"
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 38
  path: backup/backup-to-restore-system-partition
  hash: ac827c09bd5aecb02b13381448a7749a511d802d
---

> This guide has been written originally by [Ivan Alex HC](https://bananahackers.net)
{.is-info}

## What you need

- your kaiOS device
- a computer with [ADB](https://wiki.bananahackers.net/en/development/adb) installed
- The [RestoreSystem_signed.zip](https://groups.google.com/group/bananahackers/attach/15596b0f0a6906/RestoreSystem_signed.zip?part=0.1&authuser=0) file

## Steps

Before making extreme changes, take the following precautions:

1. Create a backup of the system partition and save it on the SD card. Run as [root](/root) on your device (using `adb shell`):
```
dd if=/dev/block/bootdevice/by-name/system of=/sdcard/system.img bs=2048
```

2. Place the [RestoreSystem_signed.zip](https://groups.google.com/group/bananahackers/attach/15596b0f0a6906/RestoreSystem_signed.zip?part=0.1&authuser=0)
file on the SD card, next to system.img:
```
adb push RestoreSystem_signed.zip /sdcard/
```

3. Permanently replace the recovery mode with a custom one ([read the guide](/root/recovery-mode)).
4. Now you can safely customize the system. To receive official updates you will need to restore everything by running the `RestoreSystem_signed.zip` file from Recovery. Once the process is complete, a system script will reinstall the stock version of the recovery on first boot.

**Repeat this procedure every time you decide to start customizing only the system partition.**
