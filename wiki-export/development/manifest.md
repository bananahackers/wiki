---
title: manifest.webapp
description: Provides information about an app
published: true
date: "2021-07-30T04:48:35.889Z"
dateCreated: "2020-11-07T00:08:04.763Z"
authors:
  - jm
  - Farooq Karimi Zadeh
tags:
  - development
  - manifest
  - manifest.webapp
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 64
  path: development/manifest
  hash: "9e82da7002648f7d27819ca0871800fff972303c"
---

Store the main information about an application on `manifest.webapp` on the root folder.

## origin

This option is important if, for example, you're using "activities" or other method that calls the application by it's origin url (something like `app://name.example.com`). In case that the application was installed with a UUID instead of the origin, it allows to be found.

This value will be given in `window.location.origin`.

## fullscreen

Will start the application on fullscreen mode. Option value is a string that can be `"true"` or `"false"`.

Temporal fullscreen can be request with [`element.requestFullscreen()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullScreen). See [Fullscreen API](/development/device-api/fullscreen).

See also [fullscreen behaviour](http://ukaiosdev.wikidot.com/device#toc9) and [hidding the status bar](http://ukaiosdev.wikidot.com/statusbar#toc0).

## permissions
Some APIs require certain permissions, these must be declared in the manifest.json file

```
"permissions": {
  "contacts": {
    "description": "Required for autocompletion in the share screen",
    "access": "readcreate"
    },
  "alarms": {
    "description": "Required to schedule notifications"
  }
}`
```

## External links

 - [Manifest](https://developer.kaiostech.com/getting-started/main-concepts/manifest) in KaiOS Tech under Main Concepts.
 - [Manifest](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/Firefox_OS_apps/Building_apps_for_Firefox_OS/Manifest) in FFOS wiki.
 - [Manifest](http://ukaiosdev.wikidot.com/manifest) on KaiOS Development Wiki.
