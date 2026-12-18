---
title: Notifications
description: Notify the user outside the app
published: true
date: "2020-11-06T23:10:56.178Z"
dateCreated: "2020-11-06T23:03:12.638Z"
authors:
  - jm
tags: []
locale: en
wikijs:
  id: 62
  path: development/device-api/notification
---

[Web Notifications](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API) allow to notice the user outside the application.

## Permissions

Need `desktop-notification` permission in `manifest.webapp`, which for an installed application will be **allowed** by default and doesn't need to request for current origin permission to display system notifications.

```json
    "desktop-notification": {
      "description": "Explain the user that you want to annoy him/her."
    }
```

## Send a notification

[Notification](https://developer.mozilla.org/en-US/docs/Web/API/Notification) object accept a title and many other options. See [constructor](https://developer.mozilla.org/en-US/docs/Web/API/Notification/Notification).

Simple example:

```js
if (Notification && Notification.permission === 'granted') {
  const title = "Hello World";
  const body = "The quick brown fox jumps over the lazy dog";
  const notification = new Notification(title, { body });
  notification.addEventListener('click', () => {
    notification.close();
  });
}
```

## External links

 - [Using Notifications](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API/Using_the_Notifications_API) on MDN.
