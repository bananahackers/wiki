---
title: backup
published: true
date: "2024-07-23T06:47:16.607Z"
dateCreated: "2022-01-29T10:21:46.624Z"
authors:
  - John-David Deubl
  - cyan2048
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 105
  path: backup/dump-all-partitions
  hash: "6ed62e9aba32832f287d8afc7d953972868e019b"
---

```BASH
dump_all()
{

   mkdir -p /sdcard/dumps

   for P in $(ls /dev/block/bootdevice/by-name/);
   do
      echo "-- dumping $P"
      busybox dd if=/dev/block/bootdevice/by-name/$P of=/sdcard/dumps/$(basename $P).img
   done;
}
```
