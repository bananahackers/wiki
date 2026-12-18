---
title: Editing the Homescreen App Carousel
description: "A guide on editing the 5 apps that display on the left of the homescreen on newer versions of KaiOS. "
published: true
date: "2024-07-29T04:41:04.930Z"
dateCreated: "2020-10-31T21:42:26.899Z"
authors:
  - Tania
  - Farooq Karimi Zadeh
tags:
  - guide
  - customization
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 42
  path: guides/homescreen-carousel
  hash: "9404c6757de1415727633958c24af2c685ca12e1"
---

> This guide was originally published at [https://tangela.rocks](https://tangela.rocks/files/kaios/editing-the-home-carousel/)
{.is-info}

This guide assumes you have your phone [rooted](/root)  and also you have [ADB](/development/adb) access to your device. For that you should enable [Debug mode](/development/debug-mode) on your phone.

## Proceedings
Once you're at a shell with root ADB access, you need to pull two files from the filesystem: the homescreen app package and the `webapps` list. This can be done with in this way:

```
adb pull /system/b2g/webapps/launcher.gaiamobile.org
adb pull /data/local/webapps/webapps.json
```

At this stage, you need to decide the 5 apps that we're going to put on the homescreen. Mine are going to be:

- SMS
- Email
- WhatsApp
- Calendar
- Clock

Open the `webapps.json` and find your 5 apps. Note down the 'Manifest URL'. In the case of SMS, mine is:

`app://sms.gaiamobile.org/manifest.webapp`

![A screenshot of the Manifest URL for the KaiOS SMS app](/sms_manifest.png)

As a whole, my configurations' manifests are:

| app      | manifest |
|----------|----------|---|---|---|
| sms      |app://sms.gaiamobile.org/manifest.webapp|
| email    |app://email.gaiamobile.org/manifest.webapp|
| whatsapp |https://api.kaiostech.com/apps/manifest/ahLsl7Qj6mqlNCaEdKXv|
| calendar |app://calendar.gaiamobile.org/manifest.webapp|
| clock    |app://clock.gaiamobile.org/manifest.webapp|

Now, you need to find where the original apps are referenced in the homescreen app. You pulled it from the phone earlier, and it should be a folder that looks like this:

![A screenshot of the Windows file explorer showing the contents of the launcher](/launcher_contents.png)

Unzip that, and find the main app bundle JavaScript file in the `dist` folder.

![A screenshot of the Windows file explorer showing the contents of the launcher zip file](/launcher_zip_contents_1.png)

![A screenshot of the Windows file explorer showing the contents of the launcher zip's dist folder](/launcher_zip_contents_2.png)

Open that, and it's pretty intimidating! Use Ctrl/Cmd+F to find the following string: `n.items=[["manifestURL"`, and it should take you to the definition for the side menu apps.

![A screenshot of the launcher's listing of app manifests](/launcher_manifests_listing.png)

This section is where the apps are listed, and the part we need is the part between the double square brackets. (`[[` and `]]`) You can edit this manually, by editing the manifest URLs to match the ones you noted down earlier. Alternatively, I wrote a [small JavaScript page](/kaios-homescreen-generator.html) to make the edit for you.

Once this edit is made, you need to re-zip the files that make up the launcher. I used 7-Zip to add all of the base directory to a zip archive.

![A screenshot of the menu to zip the files](/launcher_manifests_listing.png)

This zip should be named `application.zip`, and the unzipped files should be removed. 

Next, we need to push the launcher back to the phone. We shouldn't push it back to its original location as this can mess with OTA updates. Instead push it to a new location:

`adb push launcher.gaiamobile.org /data/local/webapps`

We need to tell the system about this by editing the `webapps.json` file. This is also a good time to change some bloatware from `"removable": false` to `"removable": true`. Find the launcher app in the webapps listing, and change the basepath from its original location to `/data/local/webapps`.

![A screenshot of the webapps listing with the base path changed](/launcher_basepath.png)

Finally, `adb push webapps.json /data/local/webapps/` push the file to the system, and reboot the phone (`adb reboot`).

## Result

![A photo of the finished product](/editing-homescreen-app-finished.jpg)

> The author retains the copyright ownership of this page and prohibits it being copied to any other website. Written by Tania <tangela-rocks@protonmail.com>, October 2020
{.is-warning}
