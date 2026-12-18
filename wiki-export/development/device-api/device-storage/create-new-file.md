---
title: Create a new file
description: How to create a new file
published: true
date: "2023-08-15T07:57:49.002Z"
dateCreated: "2021-06-20T13:51:15.932Z"
authors:
  - Farooq Karimi Zadeh
  - cyan2048
tags:
  - development
  - snippet
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 89
  path: development/device-api/device-storage/create-new-file
  hash: d0d88375af9378d6000e8d6e4770749d4eb58f55
---

```js
let add_file = function(filename, filepath, blob, filetype) {
  var sdcard = navigator.getDeviceStorage("sdcard");
  var file = new Blob(['+blob+'], {
    type: filetype,
  });
  var request = sdcard.addNamed(file, filepath + "/" + filename);
  request.onsuccess = function() {
    var name = this.result;
  };

  // An error typically occur if a file with the same name already exist
  request.onerror = function() {
    alert("Unable to write the file: " + this.error);
  };
};
```
