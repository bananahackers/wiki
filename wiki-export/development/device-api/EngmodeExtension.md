---
title: EngmodeExtension
description: remote code execution on KaiOS
published: true
date: "2024-06-07T20:39:38.827Z"
dateCreated: "2024-06-07T20:04:59.775Z"
authors:
  - cyan2048
tags:
  - api
  - engmodeextension
  - navigator.engmodeextension
  - navigator.jrdextension
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 136
  path: development/device-api/EngmodeExtension
  hash: "3b321575df5ac8a173906794ddda3efb5665c9b5"
---

`EngmodeExtension` is an undocumented object that can be found in `navigator.engmodeExtension`, `navigator.jrdExtension`, `navigator.kaiosExtension`. Primarily used for [remote code execution](https://en.wikipedia.org/wiki/Arbitrary_code_execution) via its `startUniversalCommand()` method. This object is used throughout KaiOS apps, most notably used in [Wallace Toolbox](https://gitlab.com/suborg/wallace-toolbox/) to do various tasks.

This object is exposed in all web contexts with some methods being disabled. The `setPropertyValue()` method can be used to set the [adb tcp port](https://groups.google.com/g/bananahackers/c/hZkJEDa9JvM) via any website accessed in the browser.

Because of this vulnerability, `EngmodeExtension` has been historically used to gain [root priviledges](http://r.gerda.tech/) via the browser alone. This vulnerability has been patched in newer KaiOS versions, however some methods are still allowed by the browser.

## Permissions

```JSON
{
  "type": "certified",
  "permissions": {
    "engmode-extension": {
      "description": "Handle KaiOS 2.5.1+ devices"
    },
    "kaiosextension": {
      "description": "Handle KaiOS 2.5 devices"
    },
    "jrdextension": {
      "description": "Handle KaiOS 1.0 devices by TCL"
    }
  }
}

```

## Typescript
```TS
/**
 * @private
 */
interface EngmodeExtension {
	startUniversalCommand(
		command: string,
		unknownBoolean: boolean
	): DOMRequest<"process-finished">;

	setCameraLed(led: 0 | 1): void;

	getPropertyValue(property: string): string;
	setPropertyValue(property: string, value: string): "true";

	getPrefValue<T extends string>(pref: string, returnValue: T): T | string;
	setPrefValue(pref: string, value: string): void;
}

interface Navigator {
	readonly engmodeExtension: EngmodeExtension;
	readonly jrdExtension: EngmodeExtension;
	readonly kaiosExtension: EngmodeExtension;
}
```


## Methods
`EngmodeExtension.getPrefValue(pref, returnValue)`
- Get a property from the system preference configuration
	- `pref` The name of the preference to retrieve
  - `returnValue` The value returned when the pref is not found or the pref is not a string pref

`EngmodeExtension.setPrefValue(pref, value)`
- Set a property in the system preference configuration
	- `pref` The name of the preference to set
  - `value` The value of the preference to set
 
`EngmodeExtension.setPropertyValue(property, value)`
- Set a property in the system Android property set (equivalent to `setprop` command)
	- `property` The name of the property to set
  - `value` The value of the property to set

`EngmodeExtension.getPropertyValue(property)`
- Get a property from the system Android property set (equivalent to `getprop` command)
	- `property` The name of the property to retrieve
 
`EngmodeExtension.setCameraLed(led)`
- toggles the flashlight or camera led
	- `led` a number, `0` turns off the led and `1` turns on the led

`EngmodeExtension.startUniversalCommand(command, unknownBoolean)`
- Run a system command as root, returns a [`DOMRequest`](./DOMRequest) with result `"process-finished"`, the `DOMRequest` will always succeed even if the command would trigger an error
	- `command` Command to run
  - `unknownBoolean` this should always be set to `true`, if not the `DOMRequest` will never resolve.

`EngmodeExtension.getSysInfo()`
- unknown method

`EngmodeExtension.run()`
- unknown method

`EngmodeExtension.stop()`
- unknown method

`EngmodeExtension.startAudioLoopTest()`
- unknown method

`EngmodeExtension.stopAudioLoopTest()`
- unknown method

`EngmodeExtension.startForceInCall()`
- unknown method

`EngmodeExtension.stopForceInCall()`
- unknown method

`EngmodeExtension.startUniversalCommandPre()`
- unknown method

`EngmodeExtension.stopUniversalCommand()`
- unknown method

`EngmodeExtension.startGpsTest()`
- unknown method

`EngmodeExtension.stopGpsTest()`
- unknown method

`EngmodeExtension.readNvitem()`
- unknown method

`EngmodeExtension.writeNvitem()`
- unknown method

`EngmodeExtension.readNvitemRoot()`
- unknown method

`EngmodeExtension.readNvitemEx()`
- unknown method

`EngmodeExtension.writeNvitemEx()`
- unknown method

`EngmodeExtension.eraseAPN()`
- unknown method

`EngmodeExtension.setDirProp()`
- unknown method

`EngmodeExtension.setDataProfileByType()`
- unknown method

`EngmodeExtension.setInitAttachProfile()`
- unknown method

`EngmodeExtension.getFilesLastTime()`
- unknown method

`EngmodeExtension.checkIsFileExist()`
- unknown method

`EngmodeExtension.checkIsCommandRunning()`
- unknown method

`EngmodeExtension.setChargerLed()`
- unknown method

`EngmodeExtension.setSubLCD()`
- unknown method

`EngmodeExtension.setKeypadLED()`
- unknown method

`EngmodeExtension.setChargingEnabled()`
- unknown method

`EngmodeExtension.setDbClickUnlock()`
- unknown method

`EngmodeExtension.fileReadLE()`
- unknown method

`EngmodeExtension.readJson()`
- unknown method

`EngmodeExtension.fileWriteLE()`
- unknown method

`EngmodeExtension.createFileLE()`
- unknown method

`EngmodeExtension.readRoValue()`
- unknown method

`EngmodeExtension.getFlipState()`
- unknown method

`EngmodeExtension.setPropertyLE()`
- unknown method

`EngmodeExtension.execCmdLE()`
- unknown method

`EngmodeExtension.setKAIOSLogPara()`
- unknown method

`EngmodeExtension.getOemfuseStatus()`
- unknown method

## Examples
Restart the KaiOS device. Taken from [AppBuster](https://gitlab.com/suborg/appbuster/-/blob/master/js/app.js).
```JS
var masterExt = navigator.engmodeExtension || navigator.kaiosExtension || navigator.jrdExtension;
if (window.confirm('Reboot phone to apply?')) {
	masterExt.setPropertyValue('sys.powerctl', 'reboot');
}
```
