---
title: Root
published: true
date: "2021-10-25T16:30:35.184Z"
dateCreated: "2020-10-30T06:32:22.887Z"
authors:
  - Farooq Karimi Zadeh
  - Affe Null
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 23
  path: root
  hash: "8715542fc9ff1c17e4e978509f96c7d0e8433302"
---

[Get root privileges on KaiOS - all YouTube videos](https://www.youtube.com/playlist?list=PLrmJqZiRHC9P97j45cFKB73OYmYmGIe4B)

Having root permissions on a KaiOS or Android device means being able to access all those functions that only the manufacturers of the device can access using the command line, and therefore ADB. These privileges depend on binary files present within multiple partitions. Having access to at least one of these really means a lot. You can get root as the default in the firmware (Boot partition) or perform backups and restores in case of damage (Recovery), or get both of these possibilities starting from the user space (using applications). 
**Getting root privileges is not risky for the device, but the use you make of it can be!**

 - [Temporary root](temporary-root) (safest method): Enables you to made all the modifications you need manually on all the firmware versions using our apps.
 - [Recovery mode](recovery-mode) (safe and unsafe methods): A working recovery is needed for flash update zips and repair the system in case that your phone is brocken.
 - [Custom firmware](custom-firmware) (parmanet root method): Apply a patch to the boot partition using a root ADBD binary and change the device's default settings.
