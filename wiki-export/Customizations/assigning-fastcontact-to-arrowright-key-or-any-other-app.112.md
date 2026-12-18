---
title: Assigning FastContact app to ArrowRight key or any other app
description: "Replace the stock Contact app with a better one!"
published: true
date: "2025-08-13T17:30:10.882Z"
dateCreated: "2022-05-08T15:45:33.986Z"
authors:
  - Farooq Karimi Zadeh
tags:
  - fastcontact
  - contact
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 112
  path: Customizations/assigning-fastcontact-to-arrowright-key-or-any-other-app
  hash: "575dbdd66c05824594663156a726b43072304241"
---

> This hack is safe meaning no changes are made to `/system` partition and changes are reverted back after factory reset or after an OTA update
{.is-success}

> This guide assumes you already have [FastContact](https://store.bananahackers.net/#fastcontact) installed on your phone.

The stock Contact app in KaiOS pre-3.0 is very laggy and slow. Luxferre has written a nice replacement named FastContact which [Farooq has written a small blog post about it](https://blog.bananahackers.net/farooqkz/fastcontact-a-great-replacement-for-the-stock-kaios-contacts-app-by-luxferre).

## Summary
In many phones, including [Nokia 800 Tough](/devices/nokia-800-tough), right arrow key opens the stock Contacts app. You can modify this behavior by modifying `launcher.gaiamobile.org` app. The app is in `/system` partition but you can get it from there, modify it and put it in `/data/local/webapps` and after modifying `/data/local/webapps/webapp.json` the Launcher app will get loaded from `/data` instead of `/system`. This way you won't lose OTA updates.

## Steps

0. [Enable debugging](/development/debug-mode) and [Root your device](/root/).
1. Get the launcher app from `/system`: `adb pull /system/webapps/launcher.gaiamobile.org`
2. Enter the `launcher.gaiamobile.org` directory and unzip `application.zip` in a clean/empty directory
3. Enter `dist/` and open `app.bundle.js`. You can [beautify the JavaScript file](/beautify-javascript-files) so that it would be much easier to edit.
4. Do use a plain text editor, without syntax highlighting or auto completion. Find and replace all `app://contact.gaiamobile.org/`s with `app://fastcontact.bananahackers.net/`
5. [Minify the file](/minifying-files) if you have beautified it.
6. Zip everything extracted from `application.zip` and name the new ZIP `application.zip` as well. Replace the old `application.zip` with the new one in `launcher.gaiamobile.org` directory.
7. Now it is time to put modified launcher app in `/data/local/webapps/`: `adb push launcher.gaiamobile.org /data/local/webapps/`
8. Get the `webapps.json` file: `adb pull /data/local/webapps/webapps.json`
9. Editing `webapps.json`, search for `"launcher.gaiamobile.org": {` and a few lines below this line edit `"basePath": "/system/b2g/webapps"` to `"basePath": "/data/local/webapps"`
10. `adb reboot` to reboot the phone.
