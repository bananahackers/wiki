---
title: Device Storage
description: Access files on a specific storage area available on the device.
published: true
date: "2021-06-20T13:54:18.791Z"
dateCreated: "2020-11-01T15:48:37.181Z"
authors:
  - jm
  - Farooq Karimi Zadeh
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 47
  path: development/device-api/device-storage/device-storage
  hash: "1daacb153ffef7d248de4453aed6724975f5bf20"
---

Getting hands on the storage with:

 - `navigator.getDeviceStorage()`: will return the `.default = true`. User can change it on *Settings App* > *Media Storage* > *Default media location*.
 - `navigator.getDeviceStorages()`: will return an array of [`DeviceStorage`](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/API/DeviceStorage) instances.

## Storage "sdcard"

This is the storage area that grants access to the device's SD card or internal memory. Depends on the user settings.

> `sdcard` is also used as the name of the device's default internal storage, which is a bit unfortunate and potentially confusing; be aware.
{.warning}

## Operations

Methods of `DataStorage` will return a [`DOMRequest`](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/API/DOMRequest) where you will attach callbacks for `onsuccess` and `onerror`, then having `this.result` and `this.error` in return.

To help the flow or you app, could be useful to wrap it in a `Promise`:

```js
function op(request) {
  return new Promise(function(resolve, reject) {
    request.onsuccess = function() {
      resolve(this.result);
    };
    request.onerror = function() {
      reject(this.error);
    };
  });
}
```

### Listing files

Listing will use a [`DOMCursor`](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/API/DOMCursor) that handles the lopping using `this.continue` function and `this.end` when done.

Operation `enumerate` gives instances of [`File`](https://developer.mozilla.org/en-US/docs/Web/API/File) objects and `enumerateEditable` of [`IDBMutableFile`](https://developer.mozilla.org/en-US/docs/Web/API/IDBMutableFile).

The following example retrieve a list of files:

```js
function load(storage, directory) {
  if (!storage) {
    return Promise.reject(new Error("No device storage found."));
  }

  return new Promise(function(resolve, reject) {
    let request = storage.enumerate(directory);

    request.onerror = function() {
      reject(this.error);
    };

    let files = [];

    request.onsuccess = function() {
      if (this.result) {
        files.push(this.result);

        if (!this.done) {
          this.continue();
        }
      } else {
        resolve(files);
      }
    };
  });
}
```

### Writing file

If the file doesn't exists yet, we could use `addNamed` operation. If it does, `getEditable` operation will return an `IDBMutableFile` instance where we could do a `.getFile()` operation to retrieve the original [`File`](https://developer.mozilla.org/en-US/docs/Web/API/File) object.

Here is an example code that writes a JSON file:

```js
function save(storage, filename, data) {
  if (!storage) {
    return Promise.reject(new Error("No device storage found."));
  }

  return new Promise(function(resolve, reject) {
    let request = storage.getEditable(filename);

    request.onerror = function() {
      if (this.error.name === 'NotFoundError') {
        let json = JSON.stringify(data, null, 2);
        let file = new Blob([json], {type: "application/json"});
        let creating = storage.addNamed(file, filename);
        creating.onerror = function (err) {
          reject(this.error);
        };
        creating.onsuccess = function() {
          resolve(file);
        };
      } else {
        reject(this.error);
      }
    };

    request.onsuccess = function() {
      let handle = this.result;
      if (handle instanceof IDBMutableFile) {
        let lockedFile = handle.open('readwrite');
        lockedFile.location = 0;
        let truncating = lockedFile.truncate();
        truncating.onerror = function() {
          reject(this.error);
        };
        truncating.onsuccess = function() {
          let json = JSON.stringify(data, null, 2);
          let writing = lockedFile.write(json);
          writing.onerror = function() {
            reject(this.error);
          };
          writing.onsuccess = function() {
            let flushing = lockedFile.flush();
            flushing.onerror = function() {
              reject(this.error);
            };
            flushing.onsuccess = function() {
              resolve(lockedFile);
            };
          };
        };
      } else if (handle instanceof File) {
        let deleting = storage.delete(filename);
        deleting.onerror = function () {
          reject(this.error);
        };
        deleting.onsuccess = function() {
          let json = JSON.stringify(data, null, 2);
          let file = new Blob([json], {type: "application/json"});
          let creating = storage.addNamed(file, filename);
          creating.onerror = function () {
            reject(this.error);
          };
          creating.onsuccess = function() {
            resolve(file);
          };
        };
      } else {
        reject(new Error("File cannot be saved."));
      }
    };
  });
}
```

## External links

 - [KaiOS Tech](https://developer.kaiostech.com/api/device-storage) documentation.
 - [MDN](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/API/Device_Storage_API) documentation.
