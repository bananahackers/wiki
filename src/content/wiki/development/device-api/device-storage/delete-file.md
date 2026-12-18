---
title: Delete a file
description: How to delete a file
published: true
date: "2021-06-20T14:39:23.884Z"
dateCreated: "2021-06-20T13:48:34.465Z"
authors:
  - Farooq Karimi Zadeh
  - John-David Deubl
tags:
  - storage
  - delete
  - snippet
  - development
  - javascript
locale: en
wikijs:
  id: 88
  path: development/device-api/device-storage/delete-file
---

## permissions

```js
"permissions": {
  "device-storage:videos":{ "access": "readonly" },
  "device-storage:pictures":{ "access": "readwrite" }
```


```js
let sdCard = navigator.getDeviceStorages("sdcard");
let requestDel = sdcard[storage].delete(path);

requestDel.onsuccess = function () {};

requestDel.onerror = function () {};
```
