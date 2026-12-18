---
title: Startup sound
published: true
date: "2020-11-02T19:49:52.015Z"
dateCreated: "2020-11-02T17:09:41.738Z"
authors:
  - Farooq Karimi Zadeh
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 51
  path: Customizations/startup-sound
  hash: "62736cefc6e52c0996eed26db8952aa159bc0f95"
---

> This guide has been written originally by [Ivan Alex HC](https://bananahackers.net)
{.is-info}

> This hack is safe meaning no changes are made to `/system` partition and changes are reverted back after factory reset or after an OTA update
{.is-success}

1. Get a copy of the `system.gaiamobile.org` applications folder from the system:

`adb pull /system/b2g/webapps/system.gaiamobile.org`

Now that you have tha `application.zip` file, you can act in two different ways:

2a. Replace the STARTUP sound (normally the path is `/resources/sounds`) with the custom one (it can be a mp3 or an ogg file, depends on the device).

2b. Add your audio file in `/resources/sounds` (or in another path if your startup sound is into a different folder) and go replace it in `/js/init_logo_handler.js` (normally this file is responsable of the startup processes).

3. Push the app and its folder on the data partition, exactly in `/data/local/webapps` using a [temporary root access](/root/temporary-root)  

`adb push system.gaiamobile.org /data/local/webapps`

4. Get the webapps.json file:

`adb pull /data/local/webapps/webapps.json`

And change the value of the `system.gaiamobile.org` app

- `basePath: /system/b2g/webapps,`

in this way

- `basePath: /data/local/webapps,`

Use the [JSONLint](https://jsonlint.com/?code=) website to verify that the format is correct for any json file you want to modify.

5. Afther this change push the `webapps.json` file in its place and reboot the phone:

```
adb push webapps.json /data/local/webapps/
adb reboot
```

After rebooting you can finally enjoy your custom startup sound. 
