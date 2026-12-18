---
title: IRIS Flip
published: true
date: "2024-07-23T10:29:14.993Z"
dateCreated: "2024-07-23T09:01:54.598Z"
authors:
  - "Bùi Minh Đức"
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 141
  path: devices/iris-flip
  hash: "71246be741480b2efe4af47a1050def800f0bc7b"
---

*ytagger in BananaHackers Matrix space contributed to this documentation.*

# IRIS Flip (SH3320)
This was the first KaiOS device to feature eSIM support and 1GB RAM. Network-locked to Consumer Cellular (US).

## Known issues
- On some occasions the phone would freeze up on boot and stuck on the Consumer Cellular logo. Many users were forced to factory reset their phone in Recovery mode to fix this.
- KaiVA initially [does not work at all](https://www.reddit.com/r/dumbphones/comments/1c4sh7w/iris_flip_voice_assistance_issues/). Consumer Cellular has since issued an software update, but the phone now no longer sets predictive T9 as default.
- To see contacts on the external screen, they must be [saved in international format](https://www.reddit.com/r/dumbphones/comments/1bnou7o/comment/kwkl1mw/) e.g. +1 for US.

## Special boot modes
### Fastboot mode
With the phone powered off, press and hold Power and Volume down at the same time until the screen lights up.

Use the volume buttons to navigate between options and Power key to select.

### Recovery mode
Boot into Fastboot mode, then select Recovery mode. Once you land at the "No command" screen, hold the Power key and press the Volume up button, then release.

Use the volume buttons to navigate between options and Power key to select.

## Getting ADB to work
Dial `*#*#9527#*#*` to turn on debugging mode and ADB access. When connected to ADB the phone will show up as `unauthorized`, but still allow debugging.

To "authorize" the phone, copy the verified ADB fingerprint keys from a debug-enabled device (see https://git.abscue.de/affe_null/weeknd-toolbox).

On KaiOS 3, DevTools socket is re-located at `/data/local/firefox-debugger-socket`.
