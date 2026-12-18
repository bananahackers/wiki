---
title: Changing memory cleanup animation on 800 Tough
published: true
date: "2025-08-13T17:30:10.882Z"
dateCreated: "2022-12-27T18:25:23.566Z"
authors:
  - Farooq Karimi Zadeh
tags:
  - customization
  - nokia
  - memory-cleanup
  - animation
  - "800t-customization"
  - "800t"
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 115
  path: Customizations/changing-memory-clean-up-animation-on-800t
  hash: "995b8384684dc0ab6cbd2fee0d312f8d92b9534b"
---

On [Nokia 800T](/devices/nokia-800-tough), there is a menu which appears once you hold the power button while on homescreen with an option to "Clean up memory" and this clean up happens while showing an animation.

This animation is stored in the System app and you can replace it with whatever you like. The file is in `/resources/power/clean_up_memory.mp4` and you must replace it with a new file with the same name and properties:

 - It must be 2.5 to 3 seconds in length.
 - It must have a resolution of your phone's display(240x320).
 - It must use `vaapi_vld` pixel format.
 
This `ffmpeg` command can convert `input.mp4` to the desired format:

```sh
ffmpeg -i input.mp4 -pix_fmt vaapi_vld -s 240x320 output.mp4
```

As an example you can see [this animation](https://farooqkz.de1.hashbang.sh/storage/download?name=cat-listening-music.mp4).
