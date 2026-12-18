---
title: Fullscreen
description: Place a given element into full-screen mode
published: true
date: "2020-11-07T00:17:33.821Z"
dateCreated: "2020-11-07T00:17:04.015Z"
authors:
  - jm
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 65
  path: development/device-api/fullscreen
  hash: c89b77d55adb88f44ac32ef20920f2c6fac91746
---

## Open application in fullscreen

See [`manifest.webapp` fullscreen](../manifest#fullscreen) option.

## Request fullscreen for element

As simple as using [`element.requestFullScreen()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullScreen).

```js
let element = document.getElementById("video");
if (element.requestFullscreen) {
  element.requestFullscreen();
}
```

## External links

 - [Fullscreen](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API/Guide) on MDN.
 - [Guide](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API/Guide) on MDN.
