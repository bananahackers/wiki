---
title: Alarm
description: Schedule actions to be run in the future
published: true
date: "2020-11-06T23:41:16.555Z"
dateCreated: "2020-11-06T23:39:16.876Z"
authors:
  - jm
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 63
  path: development/device-api/alarm
  hash: cc1832615e2409d143cb67f2e646f9b196fe882c
---

Alarms let wake up an application in some time in the future.

> This API does not show a notification to the user, it just call application code.{.info}

## Permissions

Beside permissions, a new entry on `messages` is needed (see next section).

```json
  "permissions": {
    "alarms": {
      "description": "Do things behind your back."
    }
  }
```

## Receiving alarms

Application `manifest.webapp` would need to know the file that will receive the alarm:

```json
  "messages": [
    { "alarm": "/index.html" }
  ]
```

> You need to use the same URL for setting and receiving an alarm. For example, when adding an alarm on `foo.html` or `index.html?foo=bar`, but have `{ "alarm": "/index.html" }` in your manifest messages field, you'll never receive the alarm.{.warning}

### Listen to `alarm`

An alarm is dispatched to applications through the [System Message API](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/API/Navigator/mozSetMessageHandler), so applications which want to react to alarms have to register themselves to the `alarm` messages.

```js
if (navigator.mozSetMessageHandler) {
  navigator.mozSetMessageHandler('alarm', function(mozAlarm) {
    // do something about mozAlarm
  }
}
```

## Adding an alarm

Alarms are set using the [`Navigator.mozAlarms`](https://developer.mozilla.org/en-US/docs/Web/API/MozAlarmsManager) object. There are two kind of alarms based on the respect of the time zone. In both case it's done using the [`MozAlarmsManager.add()`](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/API/MozAlarmsManager/add) method.

```js
if (navigator.mozAlarms) {
  const date = new Date("May 15, 2012 16:20:00");;
  const body = { reason: "Coffee Time" };
  const request = navigator.mozAlarms.add(
    date,
    'honorTimezone',
    body
  );
  request.onsuccess = () => {
    alert(`Alarm set in ${formatDistanceToNow(date)}`);
  };
  request.onerror = function() {
    alert(`Error ${this.error.name} when adding an alarm`);
  };
}
```

## External links

 - [Alarm API](https://developer.kaiostech.com/api/alarm) on KaiOS Tech.
 - [Alarm API](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/API/Alarm_API) on MDN.
 - [Task Scheduler API Specification](https://sysapps.github.io/web-alarms/#interface-alarmmanager) is the working draft.
