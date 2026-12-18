---
title: Developing for KaiOS wirelessly
description: In this guide by Luxferre you will be able to use some Android tablet or something to develop for KaiOS without using any wire
published: true
date: "2022-05-03T13:55:24.001Z"
dateCreated: "2022-04-23T13:07:56.761Z"
authors:
  - Farooq Karimi Zadeh
tags:
  - android
  - kaios-development-on-android
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 109
  path: development/developing-for-kaios-wirelessly
  hash: f059b2e3f1e84b678d444e86a0149c0665b1e000
---

> This guide has been written originally by [Luxferre](https://groups.google.com/g/bananahackers/c/hZkJEDa9JvM/m/2aK9IjX4CQAJ)
{.is-info}

> This hack is safe meaning no changes are made to `/system` partition and changes are reverted back after factory reset or after an OTA update
{.is-success}

Sometimes you need to test apps on your KaiOS device without any regular PC or such these nearby. So you cannot connect your device with a cable and run `adb tcpip 5555`. Fortunately there is a known security vulnerebility in KaiOS which allows changing Android property set directly from the browser.

### Step 1

Create a public page, a page your KaiOS phone can access, with a button which does this on click:

```js
var masterExt = navigator.engmodeExtension || navigator.jrdExtension || navigator.kaiosExtension
var propSet = {
  'service.adb.tcp.port': 5555,
  'ctl.stop': 'adbd',
  'ctl.start': 'adbd'
};
for(var key in propSet) {
  masterExt.setPropertyValue(key, propSet[key])
}
```

Essentially, what it does is setting the Android property service.adb.tcp.port and restarting adbd via the predefined ctl.* property hooks. Yes, I know that these hooks aren't present in KitKat-based systems, so for those, manual ADB restart will be required.

### Step 2(for Android as host)

You must prepare necessary parts on your Android phone/tablet:

 - Install Termux, preferrably from [F-droid](https://f-droid.org);
 - Within Termux, install a customized ADB binary ([recommended](https://github.com/MasterDevX/Termux-ADB)) and verify it launches correctly;
 - Within Termux, Install NodeJS(by running `pkg install nodejs` for example) and after that install [Luxferre's gdeploy](https://gitlab.com/suborg/gdeploy):
 
```shell
git clone https://gitlab.com/suborg/gdeploy.git
cd gdeploy
npm i --global
```

### Step 3
Make sure your KaiOS device and your host device(Android device in this example) are connected to the same network.

### Step 4
On KaiOS side, [enable debugging](/en/development/debug-mode) and  also [root the phone](/en/root/temporary-root) if needed.

### Step 5
On Android side, run adb connect [your_phone_ip]:5555 and then ensure you see the device in adb devices command.

### Step 5
Now you can manage the apps on the device with the `gdeploy <command>` (gdeploy list/install/uninstall/start/stop/evaluate) fully wirelessly. Use Vim or other convenient editor for the development process on your Android and Termux + gdeploy for actual device testing.

## Notes and limitations

> The `5555` TCP/IP port will remain open on the device till you reboot it. You might consider this if you connect your KaiOS device to an untrusted WiFi network.
{.is-warning}

- You'll need to re-enable the remote ADB port via web page exploit every time your reboot your KaiOS device.
- On KaiOS devices with Gonk layer based on Android version less than 6 (most MediaTek or Unisoc devices), you'll need to manually restart adbd via developer menu (Debugger - None and then Debugger - ADB & DevTools) after enabling the remote port.
- Android doesn't have a full-featured B2G-compatible WebIDE, as it's only usually viewed as a target, not as a development host. However, alternatives like gdeploy may usually be sufficient for most of our purposes.
