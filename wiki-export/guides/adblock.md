---
title: AdBlock
published: true
date: "2025-04-08T22:52:30.887Z"
dateCreated: "2020-11-03T06:19:43.807Z"
authors:
  - Farooq Karimi Zadeh
  - dr_buhu
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 56
  path: guides/adblock
  hash: c98ebad66c88fa4b1f696f24a9793a7dda7c1cc1
---

> This guide has been written originally by [Ivan Alex HC](https://bananahackers.net)
{.is-info}

> This method modifies the `/system` partition, even on a factory reset written data will stay, this also stops OTA updates.
 USE AT YOUR OWN RISK. 
{.is-warning}

> Before making applying any changes on `/system` partition [take a backup of it](/Backup/backup-to-restore-system-partition) so that you can restore back to original state with a custom recovery
{.is-warning}

> [Video on Youtube](https://youtu.be/s5-zStOmQ2g)
{.is-info}

1. Make a backup of your existing hosts file: `adb pull /system/etc/hosts`

2. Copy and paste the content of [this page](https://github.com/StevenBlack/hosts/blob/master/hosts) into a file named hosts(`wget URL -O hosts` if you have got wget). This is the official StevenBlacks file from the hosts project, the more complete and updated blacklist of unwanted websites. For more details visit the official project https://github.com/StevenBlack/hosts

3. (optional) If you want, you can edit the list by just adding unwanted sites into the following space:

```
# Custom host records are listed here.


# End of custom host records.

# Start StevenBlack
```

By adding the line `0.0.0.0 ssp.kaiads.com` you can remove annoyng ads from the official KaiOSs store, but this **can cause problems installing many apps, like WhatsApp**. Use this extension at your own risk. The author personally don't need it, they doesn't use official KaiOSs apps :) Visit the BananaHackers Store(accessible from the menu of this wiki which is on the left side if you are on Computer or top on small screens or [this link if you are too lame](https://store.bananahackers.net)) for so many alternative apps which number of them are growing.

4. Put the file on your SD card

5. Enable [the debug mode](/development/debug-mode)

6. Get a [temporary root access](/root/temporary-root). Remember, the following commands are written if you use *Telnetd* app, but you can get root in a easier way using *Wallace* and *ADBRoot*. Using them you dont need to write `busybox` or `busybox telnet localhost` and just write `exit` one time:

```
adb shell
busybox telnet localhost
mount -o remount,rw /system
cp -f /sdcard/hosts /system/etc
exit
exit
adb reboot
```

7. Done! Now your web pages are faster... and (almost) without ADs!

## External links

 - [StevenBlack Hosts](https://github.com/StevenBlack/hosts)
 - [GerdaOS Project](https://gerda.tech/)
