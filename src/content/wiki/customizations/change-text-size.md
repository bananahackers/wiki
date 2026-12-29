---
title: "Changing an App's Text Size"
description: Modify a single app to  change the default text size
published: true
date: "2021-06-24T16:00:53.256Z"
dateCreated: "2021-06-24T16:00:45.544Z"
authors:
  - dconrad
tags:
  - needs-root
locale: en
wikijs:
  id: 90
  path: Customizations/Change-Text-Size
---

The default text size can be changed in apps, though some apps deal with it better than others. There may be issues where things move around in weird ways, or (if the app is written well) things may just work out.

Unfortunately the text size is hardcoded into apps, so they all need to be individually changed.

This is a guide for version 2.5 devices, 1.0 devices are similar but not exactly the same. I have found that changing the text size on 1.0 devices tends to break the app badly, so be prepared to spend some time redoing CSS. Version 2.5 apps, on the other hand, seem to handle these changes fine for the most part.

I recommend 7.5px font size, I have found that that gives a good balance between readability and cramming text onto the screen.

Apps that I have found work with minimal to no breakage:
- Notes
- Contacts
- Messages (one line in the Messages List is slightly off-center)
- Call Log ("Communications")
- Settings

There may be more apps that can be changed in the same manner, but those were the ones that I thought needed the change the most.

This modification does require root ADB access.

> Be sure to take a full backup of some sort, a backup of all partitions via EDL is recommended.
{.is-warning}

1. Gain root ADB access
2. Pull the desired app with adb:
   ```shell
   adb pull /system/b2g/webapps/notes.gaiamobile.org
   ```
3. Create a working directory and extract the application.zip file:
   ```shell
   mkdir source
   unzip notes.gaiamobile.org/application.zip -d source
   ```
4. Find the CSS file in question, it is usually called whatever the app's name is, or possibly "style.css"
5. We want to edit the html body block, specifically change the line:
   ```css
   font-size: 10px;
   ```
   to whatever you want. I recommend 7.5px.
6. Time to put the app back on the phone! zip up the source and use ADB to push the entire package back onto the phone, but this time we will push it to `/data/local/webapps`.
   ```shell
   cd source
   rm ../notes.gaiamobile.org/application.zip
   zip -r ../notes.gaiamobile.org/application.zip ./*
   cd ..
   adb push notes.gaiamobile.org /data/local/webapps
   ```
7. Almost there! We just need to tell the phone to launch our newly modified system app. Pull the webapps.json file:
   ```shell
   adb pull /data/local/webapps.json
   ```
8. Change the notes.gaiamobile.org basePath value:
   ```json
   "basePath": "/system/b2g/webapps",
   ```
   needs to change to:
   ```json
   "basePath": "/data/local/webapps",
   ```
9. Push webapps.json back to the phone and reboot:
   ```shell
   adb push webapps.json /data/local/webapps/
   adb reboot
   ```

Ta-da! All done!
