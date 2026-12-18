---
title: Device APIs
description: "Access to different interfaces: ex. device hardware, data stored on the device, graphics and audio."
published: true
date: "2021-09-23T16:44:52.612Z"
dateCreated: "2020-10-31T22:10:06.061Z"
authors:
  - jm
  - Affe Null
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 43
  path: development/device-api
  hash: "9988a5744f2d6f5b6166ffb65de4fc0b55e377b3"
---

The WebAPI offers many different interfaces to perform various useful tasks. These are writing in JavaScript and can vary from sensor readings to graphic engines.

Check this [comprensible table with permissions](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/Firefox_OS_apps/Firefox_OS_device_APIs) on the Firefox OS archive or [this table](https://wiki.mozilla.org/WebAPI) in the Mozilla wiki.

# List of Device APIs

## Hardware and Sensors

 - [Geolocation](geolocation): uses a mixtue of cellular network data, GPS data, and/or Wi-Fi data to obtain your current geographic position.
 - [Device Storage](device-storage): access the file system, most notably the internal memory and SD card of the device.
 - [Keyboard Events](keyevents): basically old `keydown` and `keyup`, with some gotchas.

## Communication APIs

 - [Notification](notification): allow sending system notifications to the end user.
 - [Alarm](alarm): allows applications to schedule actions to be run in the future.

## Other

 - [Fullscreen](fullscreen): request fullscreen temporary.
 - [App management](app-mgmt): list, install, uninstall and open apps
 - [Daemon APIs](non-standard-daemon-apis): these APIs are provided in a non-standard way by the `api-daemon`, which is separate from Gecko and allows using native functionality from webapps

# External links

 - [B2G API](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/API) and [MDN API](https://developer.mozilla.org/en-US/docs/Web/API) indexes.
 - [KaiOS API](https://developer.kaiostech.com/docs/06.api/web-apis) reference.
