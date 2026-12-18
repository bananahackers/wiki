---
title: App management
description: APIs to install Apps and to manage them
published: true
date: "2021-04-13T06:43:23.705Z"
dateCreated: "2020-11-11T13:45:57.629Z"
authors:
  - John-David Deubl
  - Affe Null
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 69
  path: development/device-api/app-mgmt
  hash: "18ac2758c305e24d5569299d4882b98ec4abd15c"
---

## Installing apps

With this snippet you can install apps, as a parameter you have to enter the path to the app which is on SD card.

```javascript
    function install(param) {

        var request = sdcard.get(param);

        request.onsuccess = function() {
            var file = this.result;
            installPkg(file);
        };

        request.onerror = function() {
            console.log("Installation error: " + this.error);
        };
    }

    function installPkg(packageFile) {
        navigator.mozApps.mgmt
            .import(packageFile)
            .then(function(e) {
            })
            .catch((error) => {
          
                //alert("Installation error: " + error.name + " " + error.message);
                if (error.name === "noMetadata") {
                   
                }
                if (error.name === "AppAlreadyInstalled") {
                    ("Installation error: App Already Installed.");
                }

                if (error.name === "InvalidPrivilegeLevel") {
                 
            });
    }
```
## Listing apps
The `navigator.mozApps.mgmt.getAll()` function returns a request object, which can be assigned `onsuccess` and `onerror` events.
When `onsuccess` is called, the request's `result` property contains an array of app objects.
The following code shows a list of apps in an alert box:
```javascript
    var request = navigator.mozApps.mgmt.getAll();
    var list = "";

    request.onsuccess = function(){
        request.result.forEach(function(app){
            list += "App name: " + app.manifest.name + "\n";
        });
        alert(list);
    }
```

## The app object
### Properties
 - `manifest`: The manifest of the app, represented as an object
 - `manifestURL`: The URL of the app manifest
### Methods
 - `launch([entry_point])`: Launch the app
## Uninstalling apps
To uninstall an app, pass the app object to `navigator.mozApps.mgmt.uninstall`.
## Links
 - [App object documentation on MDN](https://developer.mozilla.org/en-US/docs/Archive/B2G_OS/API/DOMApplication)
 - [Management API on MDN](https://developer.mozilla.org/en-US/docs/Archive/Marketplace/API/App_installation_and_management_APIs)
   - [navigator.mozApps.mgmt](https://developer.mozilla.org/en-US/docs/Archive/Marketplace/API/DOMApplicationsManager)
     - [getAll](https://developer.mozilla.org/en-US/docs/Archive/Marketplace/API/DOMApplicationsManager/getAll)
