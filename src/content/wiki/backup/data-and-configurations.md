---
title: "Backup / restore of data, multimedia, apps and configurations"
published: true
date: "2024-07-23T06:47:37.728Z"
dateCreated: "2020-11-01T17:20:36.014Z"
authors:
  - John-David Deubl
tags:
  - needs-root
locale: en
wikijs:
  id: 49
  path: backup/data-and-configurations
---

## Where is the data stored
|What|Where|
| :----| :---: |
|applications|`/data/local/webapps` <br> `/data/local/permissions.sqlite`|
|system configurations|`/data/local/config`|
|personal data|`/data/local/storage`|

## How to backup

You need these permissions:
 - [Root](/root)
 - [Debug mode](/development/debug-mode)
 
Dependencies:
- ADB shell

```shell
mkdir local && cd ./local && adb pull /data/local/webapps && adb pull /data/local/permissions.sqlite && adb pull /data/local/storage && adb pull /data/local/config && cd`
```


## How to restore
 Dependencies:
- ADB shell


You need these permissions:
- [Root](/root)
- [Debug mode](/development/debug-mode)

```shell
adb push local /data/
adb reboot
```
