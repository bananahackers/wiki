---
title: Change SMS and alarm tones
published: true
date: "2024-07-29T04:40:09.638Z"
dateCreated: "2021-12-19T03:41:05.976Z"
authors:
  - dconrad
  - "Bùi Minh Đức"
tags:
  - customization
  - sms
  - message
  - alarm
  - ringtune
  - tone
locale: en
wikijs:
  id: 103
  path: guides/change-sms-and-alarm-tones
---

# Change SMS and alarm tones

The SMS Alert tone doesn't appear to honor the selection in the settings app for "Notice Alerts", it appears to be hardcoded into the sms.gaiamobile.org app. So we will need to pull the app via adb, add the ringtone we want, set it in a javascript file, and put the app back on the phone as described many times elsewhere here on bananahackers wiki.

Someone much more versed in KaiOS than I could probably implement a bugfix so that the sms app would actually honor the Notice Alert tone selected in the settings app as it should. This would be the proper solution. Meanwhile, we can manually change it as a workaround.

This is a guide for version 2.5 devices. Only tested on an Alcatel 4052C so far.

This modification isn't hard, but does require root ADB access.

> Be sure to take a full backup of some sort, a backup of all partitions via EDL is recommended. Like anything here, there are no guarantees!
{.is-warning}

1. Gain root ADB access and pull the sms.gaiamobile.org app from /system/b2g/webapps/
2. Place the tone you want into the sounds/ directory and open js/activity_handler.js. The line we want to change is `notifyAudio:` below:
   ```js
   let ActivityHandler = {
     isLocked: false,
     handlerBackup: null,
     activityBackup: null,

     // Will hold current activity object
     _activity: null,
     _lastMessage: false,

     // Define the notify sound file.
     // Defect7662961-tingting.chao@tcl.com-begin
     //notifyAudio: '/sounds/New Message_MA.ogg',
     // Defect8253798-tingting.chao@tcl.com-begin
     //notifyAudio: '/sounds/ATT_MOBILITY_BNS_TEXT_IN.mp3',
     //notifyAudio: '/sounds/CRICKET_GUITAR.WAV',
     notifyAudio: '/sounds/Strum.ogg',
     // Defect8253798-tingting.chao@tcl.com-end
     // Defect7662961-tingting.chao@tcl.com-end
     alertBody: null,// Defect7425993-tingting.chao@tcl.com-Delivery/Read Report Indicators-add

     init: function() {
       if (!window.navigator.mozSetMessageHandler) {
         return;
       }
   ```
3. Zip up the app and push it back to /data/local/webapps/
4. Change the /data/local/webapps/webapps.json file so that it looks for the sms app in /data/local/webapps instead of /system/b2g/webapps, and you should be good to go!

Ta-da! All done!

---


> This guide has been written originally by [Ivan Alex HC](https://bananahackers.net)
{.is-info}

> This hack is safe meaning no changes are made to `/system` partition and changes are reverted back after factory reset or after an OTA update
{.is-success}

The application that takes care of the clock alarm is located in*
*/system/b2g/webapps/clock.gaiamobile.org, you can safely extract
it from the system ROM using the command:*

```shell
adb pull /system/b2g/webapps/clock.gaiamobile.org
```

However, this app differs from one device to another, in particular as regards the detection of multimedia files used as sound (MP3, OGG, OPUS...) all located in the `internal/shared/resources/media/alarms` folder of the `application.zip` file.

This guide aims to get around this by downloading and modifying a
simpler version of the Clock app, from a Nokia 8110 4G, so that you can
install it on any KaiOS phone, using WebIDE or manually replacing it on `/data`, without losing updates.

## Download and editing

[Download](https://cdn.discordapp.com/attachments/472006912846594050/769270894727921694/clock.gaiamobile.org8110.zip) and extract the Clock app of the Nokia 8110 4G from this link, then explore the application.zip file to the `/shared/resources/media/alarms` folder, containing all the audio files and `list.json`, the list of all these tracks with the name that must be shown on the menu. On the Nokia 8110 4G the file contain this:

```json
{
Alarm_Clock_1.opus: {l10nID: Alarm_Clock_1},
Alarm_Clock_2.opus: {l10nID: Alarm_Clock_2},
Alarm_Clock_3.opus: {l10nID: Alarm_Clock_3}
}
```

There are some alarm clock hidden into the Clock app, to enable all of them just copy and paste this:

```json
{
ac_africa.ogg: {l10nID: Africa},
ac_amazon.ogg: {l10nID: Amazon},
ac_disco.ogg: {l10nID: Disco},
ac_fairy_tales.ogg: {l10nID: Fairy_Tales},
ac_fresh.ogg: {l10nID: Fresh},
ac_galaxy.ogg: {l10nID: Galaxy},
ac_mojito.ogg: {l10nID: Mojito},
ac_techno.ogg: {l10nID: Techno},
ac_woody.ogg: {l10nID: Woody},
Alarm_Clock_1.opus: {l10nID: Alarm_Clock_1},
Alarm_Clock_2.opus: {l10nID: Alarm_Clock_2},
Alarm_Clock_3.opus: {l10nID: Alarm_Clock_3}
}
```

As you can see, its sufficient to add a line. For example, if you add a `SAMPLE.mp3file` in `/shared/resources/media/alarms` you must write this line:

```json
SAMPLE.mp3: {l10nID: SAMPLE},
```

Where SAMPLE is the name of the track that will be shown on the list. Use the [JSONLint](https://jsonlint.com/?code=) website to verify that the format is correct for any json file you want to modify.

> NOTE that most likely the name of the track you have chosen will not appear, you will probably have to find out how to add it inthe two files `panel.html` which are located in the `alarm_settings` and `alarm_edit` folders, both placed in `/js/panels`, but this is an issue that you can simply ignore if you have chosen your favorite song as your alarm clock.
{.is-info}

## How to replace the stock one

To install our custom Clock app, use WebIDE, like any other third party app. The only problem though is that we will have two Clock apps in our menu. The first option to solve this problem is to uninstall the existing one through [the appropriate guide](/guides/removing-preinstalled-apps), as I have already mentioned at the top of this page... or alternativelly, the second option is to replace the stock one in `/data` manually, like this:

1. Push the app and its folder on the data partition, exactly in `/data/local/webapps` using a [temporary root access](/root/temporary-root):

   `adb push clock.gaiamobile.org /data/local/webapps`

1. Get the `webapps.json` file:

   ```shell
   adb pull /data/local/webapps/webapps.json
   ```

   And change the value of the `clock.gaiamobile.org` app

   - `basePath: /system/b2g/webapps,`

   in this way

   - `basePath: /data/local/webapps,`

   Use again the [JSONLint](https://jsonlint.com/?code=) website o verify that the JSON file format is correct.

1. Afther this change push the `webapps.json` file in its place and reboot the phone:

   ```shell
   adb push webapps.json /data/local/webapps/
   adb reboot
   ```

After rebooting you have your personal alarm clock to choose on the list!
