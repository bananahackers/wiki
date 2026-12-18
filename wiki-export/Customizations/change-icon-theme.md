---
title: Change icon theme
published: true
date: "2021-02-08T18:17:57.437Z"
dateCreated: "2021-02-03T11:13:45.556Z"
authors:
  - cyan2048
  - Farooq Karimi Zadeh
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 80
  path: Customizations/change-icon-theme
  hash: bdc1ebf1932178fcc021e10c0a07540884a84fdf
---

> This guide has been written originally by [Ivan Alex HC](https://bananahackers.net)
{.is-info}

> This hack is safe meaning no changes are made to `/system` partition and changes are reverted back after factory reset or after an OTA update
{.is-success}

1. Get a copy of the desired application's folder from the system (for example the Contact app):
`adb pull /system/b2g/webapps/contact.gaiamobile.org`

2. Extract the application.zip, search the path of the icons (by reading the manifest.webapp file) and replace the icon with a custom one.

3. Push the app and its folder on the data partition, exactly in `/data/local/webapps` while using a [temporary root access](/root/temporary-root):
`adb push contact.gaiamobile.org /data/local/webapps`

4. Get the **webapps.json** file:
`adb pull /data/local/webapps/webapps.json`

And change the value of the contact․gaiamobile․org app
`"basePath": "/system/b2g/webapps",`
in this way:
`"basePath": "/data/local/webapps",`

Use the [JSONLint website](https://jsonlint.com/) to verify that the format is correct for any json file you want to modify.

5. After this change push the webapps.json file in its place and reboot the phone:
```
adb push webapps.json /data/local/webapps/
adb reboot
```

After rebooting you will see the new icon theme on your app. You can do the same in bulk, by apply the changes in the whole folder.
