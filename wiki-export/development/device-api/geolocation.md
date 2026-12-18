---
title: Geolocation
description: An object able to programmatically obtain the position of the device
published: true
date: "2020-11-01T03:59:22.349Z"
dateCreated: "2020-10-31T22:23:05.317Z"
authors:
  - jm
  - Farooq Karimi Zadeh
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 44
  path: development/device-api/geolocation
  hash: f4b57bf27e1efb210ffdf7a258f965e29ca76a53
---

An object with this interface is obtained using the `navigator.geolocation` property.

## Permissions

Before using `Geolocation` the following permission need to be added to the `manifest.webapp`:

```json
  "permissions": {
    "geolocation": {
      "description": "Get/watch your current position."
    }
  }
```

![geolocation-permission.png](/development/device-api/geolocation-permission.png){.align-right}

On the first usage of the API, a dialog will ask the user to allow or deny the permission.

<div style="clear:right"></div>

## Get current position

To add something else to the many examples on Internet, the `Promise` API is also available in KaiOS and might be useful to use them together.

For example:

```js
function locate(enableHighAccuracy, retryTimeout) {
  return new Promise(function(resolve, reject) {
    navigator.geolocation.getCurrentPosition(
      function(position) {
        resolve(position);
      },
      function(error) {
        if (error.code === 3 && retryTimeout + 1 <= maxTimeouts) {
          locate(enableHighAccuracy, retryTimeout + 1).then(resolve).catch(reject);
        } else {
          reject(error);
        }
      },
      {
        maximumAge: 0,
        timeout: 30000 + (retryTimeout * 30000),
        enableHighAccuracy: true,
      }
    );
  });
}
```

To be used like:

```js
locate(false, 0)
.then(function(position) {
  const lat = position.coords.latitude;
  const lng = position.coords.longitude;
  console.log(`You're at ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
})
.catch(function(error) {
  if (error.code === 1) {
    console.log('Please allow geolocation permissions');
  } else if (error.code === 2) {
    console.log('Geolocation failed');
  } else if (error.code === 3) {
    console.log('Geolocation took too long');
  }
});
```

> Remember that `Geolocation` API cannot be request on page load and must be triggered by an user action.{.info}

### Success Position

Once the success function is called, is given a [`GeolocationPosition`](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationPosition) object which has the position `timestamp` and `coords`.

[`GeoLocationCoordinates`](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationCoordinates) object will have many juicy items to work with:

 - **longitude** and **latitude** are the actual coordinates. This position can be off by **accuracy** meters.
 - **altitude** and **altitudeAccuracy** both in meters.
 - **speed** and **heading** are the data from the GPS, in which direction are you heading and to what speed. If `speed === 0`, then you are still. Heading is an angle in degrees and speed meters by seconds.

### Options

For functions of this API that accept options, the following are expected:

 - **enableHighAccuracy**: mostly about power usage, check before if the user is low on battery to pass `true`, as it might be enabling wifi even is it off.
 - **timeout**: time (in milliseconds) before failing. Notice that this is `Infinity` by default, so no error with code `3` will ever be thrown.
 - **maximumAge**: time (in milliseconds) to keep the last returned value. Default to `0`. Recommended to keep it like this.

Read [`GeolocationPositionOptions`](https://developer.mozilla.org/en-US/docs/Web/API/PositionOptions) for more info.

### Errors

There are three reasons that an error could be thrown with this API:

 - **Permission denied**: the user deny/cancelled the permission dialog.
 - **Position unavailable**: the information is not there.
 - **Timeout**: time allowed to acquire the geolocation was reached before the information was obtained.

Read [`GeolocationPositionError`](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationPositionError) for more info.

## External links

 - [MDN Guide](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API): show more details on the API and a non-basic example.
 - [Basic example](https://developer.kaiostech.com/api/geolocation/getposition) on KaiOS Tech.
 - References on [KaiOS](https://developer.kaiostech.com/api/geolocation) and [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation).
