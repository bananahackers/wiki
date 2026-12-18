---
title: Special boot modes
published: true
date: "2025-08-30T17:17:40.571Z"
dateCreated: "2024-11-06T07:43:03.628Z"
authors:
  - "Bùi Minh Đức"
tags: []
locale: en
wikijs:
  id: 150
  path: guides/boot
---

- [Recovery mode](/guides/boot/recovery)

  Located in a separate bootable partition from the main operating system, Recovery mode gives you a small environment to do maintenance tasks, such as resetting the device to the factory state or installing *signed* ZIP updates from phone manufacturers. You can also flash a custom recovery partition, which gives you access to more stuff.

  *To boot from ADB:* `adb reboot recovery`

- [Fastboot mode](/guides/boot/fastboot)

  TBD

- [EDL mode](/guides/boot/edl)

  **E**mergency **D**own**l**oad mode is a low-level boot mode for devices with Qualcomm chipsets, which allows technicians and experienced users to bypass KaiOS and flash partitions to perform repairs, unbrick devices or modify the operating system. In this mode, the host device communicates with the phone over the proprietary Sahara and Firehose protocols.

  *To boot from ADB:* `adb reboot edl`
