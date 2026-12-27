---
title: Removing pre-installed apps
published: true
date: "2025-10-31T08:37:17.675Z"
dateCreated: "2020-10-30T06:36:30.078Z"
authors:
  - Farooq Karimi Zadeh
  - "Bùi Minh Đức"
tags:
  - debloat
  - bloatware
  - remove
  - app
locale: en
wikijs:
  id: 28
  path: guides/removing-preinstalled-apps
---

> We're working on updating this page for KaiOS 3 devices.
{.is-info}

> This hack is safe meaning no changes are made to `/system` partition and changes are reverted back after factory reset or after an OTA update
{.is-success}

Now that we have [temporary root tools](/root/temporary-root) we can uninstall pre-installed apps without loosing OTA-updates. All the apps are installed on the `/data` partition, even the pre-installed (the app copies on `/system` are only the "installation-media").

There are two ways, debending on the use of the "telnet" protocol or a direct root access (using ADBroot or Wallace/Wallace Tootlbox).

[Video on Youtube](https://www.youtube.com/embed/4Td_uCIWCLo)

**Learn more about Telnetd, ADBroot, Wallace and all the temporary root apps:
[temporary root](/root/temporary-root)**

## Method 1 (slower): using Telnetd

> [source by Speeduploop](https://groups.google.com/d/msg/bananahackers/A9ATI7q1QJk/SO8vp2fmAwAJ)
{.is-info}


1. Get a [temporary root access](/root/temporary-root) using Telnetd app

2. Get the `webapps.json` file from the `/data` partition:

   ```shell
   adb shell
   busybox telnet localhost
   cp /data/local/webapps/webapps.json /sdcard/
   exit
   exit
   adb pull /sdcard/webapps.json
   ```

3. Open `webapps.json` with a text-editor which preserve the line-endings (on Windows you can use Notepad++ which is free and free and lightweight). For every app you might want to uninstall, change the field/line `"removable": false,` to `"removable": true,`

4. Push the webapps.json on `/data/local/tmp`:

    * To have a modded copy of webapps.json on device's temp-folder.

   ```shell
   adb push webapps.json /data/local/tmp
   ```

    * To replace the 'real' file `webapps.json`:
    

   ```shell
   adb shell
   busybox telnet localhost
   cd /data/local/webapps
   cp webapps.json webapps.json_bak
   rm webapps.json && cp /data/local/tmp/webapps.json . && chmod 600 webapps.json && chown root:root webapps.json
   ```

5. Now check permissions:

   `ls -la webapps.json`

   should respond with something like this

   `-rw------- root root 57563 2019-03-23 15:58 webapps.json`

   Date and time may differ, but the `-rw------- root root` part needs to be exact!

6. If all is correct and without errors:

   `adb reboot`

After the reboot the apps are still there, but the "options" menu of the app-drawer now allows you to uninstall them in a clean way like any other app!

Because we didn't modified the `system` partition:

 - OTA Updates are not prevented and will work
    
 - Pre-installed apps will re-install on a factory-reset
    

But until factory-reset the apps are gone and the space on `/data` is freed.

## Method 2 (faster): using ADBroot or Wallace / Wallace Toolbox

1. Get a [temporary root access](/root/temporary-root) using  **Wallace**, **Wallace Toolbox** or **ADBRoot**, unlike the previous method, these apps allows you a direct root shell access

2. Get the webapps.json file from the `/data` partition:

   ```shell
   adb pull /data/local/webapps/webapps.json_
   ```
   doing a backup of this file is recommended, from Linux / macOS:

   ```shell
   cp webapps.json webapps.json.bak_
   ```

   from Windows (PowerShell), assuming ADB is installed in "C":

   ```powershell
   Copy-Item -Path C://webapps.json -Destination C://webapps.json.bak
   ```

3. Open `webapps.json` with a text-editor which preserve the line-endings (on Windows you can use Notepad++). For every app you might want to uninstall, change the field/line `"removable": false,` to `"removable": true,`

4. Push the `webapps.json` on `/data/local/webapps`:

   ```shell
   adb push webapps.json /data/local/webapps/
   ```

5. If all is correct and without errors:

   ```shell
   adb reboot
   ```

After the reboot the apps are still there, but the "options" menu of the app-drawer now allows you to uninstall them in a clean way like any other app!

But until factory-reset the apps are gone and the space on /data is freed.

## Method 3 (supersonic): Install Wallace Toolbox

> All credits to Luxferre
{.is-info}


A new version of the versatile [Wallace Toolbox](/root/temporary-root) utility, 0.0.6, allows to remove all unnecessary pre-installed/system apps from the standard menu.

All the changes can be reverted with a simple factory reset.

[Video on Youtube](https://www.youtube.com/embed/Rki__I6Zkac)

Tested on Nokia 2720 Flip (video) but can work on any KaiOS device with Busybox present (and even where it isn't present, it can be easily installed with OmniBB or similar utility program).

**Download it from here:**

[Wallace Toolbox - GitLab](https://www.google.com/url?q=https%3A%2F%2Fgitlab.com%2Fsuborg%2Fwallace-toolbox%2F-%2Freleases&sa=D&sntz=1&usg=AFQjCNEU9EaoQuIu-AZGxPDRQv0SgGHLsg)
