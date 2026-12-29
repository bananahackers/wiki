---
title: Disabling Text Input Method Toasters
description: Modify the System Application to disable text input method toasters
published: true
date: "2021-05-29T18:20:08.234Z"
dateCreated: "2021-05-26T03:44:17.701Z"
authors:
  - dconrad
  - Farooq Karimi Zadeh
tags:
  - needs-root
locale: en
wikijs:
  id: 84
  path: Customizations/Disable-Toasters
---

The drop-down toasters can be disabled by modifying the system application. It only takes removing a couple lines of javascript code, but we are going to be modifying the system application, so all precautions should be taken to be able to restore the phone to a working state should something go wrong.

This is a guide for version 2.5 devices, 1.0 devices are similar but not exactly the same.

This modification does require root ADB access.

> Be sure to take a full backup of some sort, a backup of all partitions via EDL is recommended.
{.is-warning}

1. Gain root ADB access
2. pull system app with adb:
   ```shell
   adb pull /system/b2g/webapps/system.gaiamobile.org
   ```
3. create a working directory and extract the application.zip file:
   ```shell
   mkdir source
   unzip system.gaiamobile.org/application.zip -d source
   ```
4. make a backup of js/keyboard_manager.js just in case
   ```shell
   cp js/keyboard_manager.js js/bak.keyboard_manager.js
   ```
5. Because the file is minified, copy the entirety of js/keyboard_manager.js into an online "javascript beautifier" tool
6. We need this block of code:

   ```js
        _publishModeChanged: function(value) {
            var idMap = {
                'abc': 'ime-lowercase',
                'ABC': 'ime-uppercase',
                '123': 'ime-number',
                'Abc': 'ime-capitalize',
                'T9': 'ime-predictive'
            };
            var displayName = this.keypadHelper.DISPLAY_LANGUAGES[this.activeLayout];
            var iconText = this.keypadHelper.LANGUAGES_ICON_TEXT[this.activeLayout];
            window.dispatchEvent(new CustomEvent('keyboard-mode-changed', {
                detail: {
                    mode: value.mode,
                    iconText: iconText,
                    activeLayout: this.activeLayout
                }
            }));
            if (value.byUser) {
                var ariaLabel = navigator.mozL10n.get(idMap[value.mode]);
                if (iconText && value.mode === 'abc') {
                    this._showToaster({
                        text: displayName
                    });
                    return;
                }
                if (value.mode === 'T9') {
                    if (this.activeLayout.indexOf('chinese') > -1 || this.activeLayout === 'korean') {
                        this._showToaster({
                            text: displayName,
                            ariaLabel: ariaLabel
                        });
                    } else {
                        this._showToaster({
                            text: ariaLabel,
                            ariaLabel: ariaLabel
                        });
                    }
                    return;
                }
                this._showToaster({
                    text: value.mode,
                    ariaLabel: ariaLabel
                });
            }
        },
   ```

   All we need to do is remove all calls to `this._showToaster()`. They are split into multiple lines, so be sure to remove the entire block, like:

   ```js
         this._showToaster({
             text: value.mode,
             ariaLabel: ariaLabel
          });
   ```

7. Copy the entire file back into js/keyboard_manager.js (optionally, you can run it through an online "Javascript Minifier" to squish it all back together)
8. Time to put the system app back on the phone! zip up the source and use ADB to push the entire package back onto the phone, but this time we will push it to `/data/local/webapps`.
   ```shell
   cd source
   rm ../system.gaiamobile.org/application.zip
   zip -r ../system.gaiamobile.org/application.zip ./*
   cd ..
   adb push system.gaiamobile.org /data/local/webapps
   ```
9. Almost there! We just need to tell the phone to launch our newly modified system app. Pull the webapps.json file:
   ```shell
   adb pull /data/local/webapps.json
   ```
10. Change the system.gaiamobile.org basePath value:
    ```json
    "basePath": "/system/b2g/webapps",
    ```
    needs to change to:
    ```json
    "basePath": "/data/local/webapps",
    ```
11. Push webapps.json back to the phone and reboot:
    ```shell
    adb push webapps.json /data/local/webapps/
    adb reboot
    ```

Ta-da! All done!
