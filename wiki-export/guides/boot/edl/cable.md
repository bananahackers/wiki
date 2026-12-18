---
title: DIY universal EDL cable
description: How to make a handcrafted EDL cable
published: true
date: "2024-11-06T07:48:11.023Z"
dateCreated: "2021-01-23T19:40:36.700Z"
authors:
  - Farooq Karimi Zadeh
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 77
  path: guides/boot/edl/cable
  hash: ca109e13dd306b7ce5dab90be0e60347abbc1ca7
---

## How to make the cable?

1. Get a spare microUSB cable and strip the insulation somewhere in the middle;
![step_one.png](/edl/step_one.png){.align-center}
2. Detect the D+ and GND wires (**usually** green and black) and strip the insulation on them.
![step_2.png](/edl/step_2.png){.align-center}
This operation is necessary to allow the two cables to connect temporarily to send the signal to the PC that a device in EDL mode is connected (see the following diagram).
![diagram.png](/edl/diagram.png)

*You have just transformed a simple, common and inexpensive microUSB cable into a necessary tool to perform operations in EDL mode on Qualcomm-based devices. In fact an official cable with connector and which may require welding would require costs and not easy availability.*
## How to use the cable?

1. Turn off the phone and connect the microUSB end of the cable to it, press the stripped wires against each other and connect USB plug to the PC;
2. Keep holding the wires for at least 5 seconds, then disconnect them from each other;
3. After this, disconnect the wires from each other. Now the PC should detect the phone in EDL mode / USB PID 9008.

## Useful videos

 - https://vimeo.com/353108727
 - https://youtu.be/mew2QYmwCnc
