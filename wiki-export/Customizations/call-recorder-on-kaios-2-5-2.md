---
title: Call recorder on KaiOS 2.5.2 and other newer devices
published: true
date: "2024-06-09T18:36:29.659Z"
dateCreated: "2020-11-18T22:12:08.798Z"
authors:
  - Anthrox
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 71
  path: Customizations/call-recorder-on-kaios-2-5-2
  hash: e3e5e167dbeddcd6814a7db287c56420ae48cad1
---

# Function: Call Recorder
> This guide has been written originally by [Luxferre](https://groups.google.com/g/bananahackers/c/WpZBR4a06WA), expanded by [Anthrox](mailto:anthrox@thecompany.pl).
{.is-info}

> This hack is safe meaning no changes are made to `/system` partition and changes are reverted back after factory reset or after an OTA update.
{.is-success}

> Minimum KaiOS 2.5.2 required.
*(This feature works properly on KaiOS 2.5.2 version and is not supported on earlier versions)*
{.is-warning}

# Activation methods
## Method 1: Wallace Toolbox
1. Install [Wallace Toolbox](https://gitlab.com/suborg/wallace-toolbox/-/releases) on the phone (you can use the **WebIDE** for this[^1]).
1. Run the program on the phone, on the screen you are interested in the option:
`2: Call record ON/AUTO/OFF`
![wallace-0-0-6-toolbox-menu.png](/wallace-0-0-6-toolbox-menu.png)
1. Press the <kbd>2</kbd> key to select recording mode.
1. *(Optionally step)* you can change more settings in **WebIDE**:
4.1 Run **WebIDE** and connect to your phone.
4.2 Go to **OTHER** -> **Device Settings**.
4.3 Now take a look at the screenshot:
![webide-call-record-settings-20201119-anthrox.png](/webide-call-record-settings-20201119-anthrox.png)

>A new version of the versatile Wallace Toolbox utility, allows to activate call recording from the standard menu.
>
>All the changes can be reverted with a simple factory reset.
[Video on Youtube](https://www.youtube.com/embed/Rki__I6Zkac)
>
>Tested on **Nokia 2720 Flip** & **Nokia 800 Tough** but can work on any KaiOS device with Busybox present (and even where it isn't present, it can be easily installed with OmniBB or similar utility program).
{.is-info}

## Method 2: WebIDE
> **Hint:** If you have used **Method #1: Wallace Toolbox** before, you do not need to manually enter the following values.
{.is-info}
1. Connect with WebIDE, go to the "Device Settings" and set the following:

>callrecording.mode = <kbd>on</kbd> or <kbd>auto</kbd> *(manual or automatic recording)*
callrecording.notification.enabled = <kbd>false</kbd> *(popup message with start/stop status)*
callrecording.vibration.enabled = <kbd>true</kbd> *(discreetly vibrate when starting recording)*
callrecording.file.format = `wav`> *(other file formats: `3gpp`, `ogg`, `opus`)*

Now, if your KaiOS phone has a Camera button, recording will be toggled with it. If there's no Camera button, recording can be toggled by pressing Left arrow, a "REC" icon will appear.
The resulting files will be stored in the "callrecording" directory of your main storage (internal or sdcard).

# Known issues
Call Recorder feature is under development, not all functions work properly. Here are some ways to fix known issues temporarily.

## Cutting off conversations
> **Problem:** If the display will be extinguished, we can only record ~ 2:00 - 4:00 minutes of conversation. We will also hear an ugly clicking effect.
{.is-danger}



**Repair method:** 
Don't let the display turn off while calling.
<kbd>Settings</kbd> -> <kbd>Personalization</kbd> -> <kbd>Display</kbd> -> <kbd>Screen Timeout</kbd> -> <kbd>Never</kbd>
> **Warning:** This repair method is not perfect, but it partially solves the problem.
> If the keypad is locked when someone calls us, the display will turn off during an incoming call :(
{.is-warning}

## Missing "callrecording" folder
> **Problem:** Recording function is enabled, but after calling I can't see the "callrecording" directory in internal location in File Manager.
{.is-danger}

The phone automatically creates a "callrecording" folder, but in internal location is `HIDDEN`.

**Repair method #1:**
Use the search engine in the File Manager to show the missing folder in internal memory.

**Repair method #2** *(microSD card is required)***:**
Change default save location in <kbd>Settings</kbd> from <kbd>Internal</kbd> to <kbd>SDCard</kbd>.

**Repair method #3:**
Install [File Manager modded by Anthrox/TheCompanyPL](https://thecompany.pl/anthrox/kaios/filemanager.gaiamobile.org_modded_by_anthrox_thecompanypl.zip) with unlocked visibility "callrecording" folder in internal memory.

## Unable to delete files in "callrecording" folder
> **Problem:** Cannot delete any files inside the '**callrecording**' folder if save location is set to "SDCard".
{.is-danger}

**Repair method #1:**
Change default save location in <kbd>Settings</kbd> from <kbd>SDCard</kbd> to <kbd>Internal</kbd>.

**Repair method #2:**
Delete the "callrecording" folder.

> **Warning:** This repair method is not perfect, but it partially solves the problem.
{.is-warning}

# FAQ
## Can I save files to subfolders?
> **Question:** Could the phone save files to subfolders?
>e.g.:
> `/callrecording/MOM/*.wav`
> `/callrecording/GIRL/*.wav`
> 
> <kbd>MOM</kbd>, <kbd>GIRL</kbd> sub-directiory names read by phone automatically from the Contact.
> 
> or/and change `*.wav` file name template e.g.
> NUMBER_TIMENUMBER_OUTGONING_0_1.wav
> to
> NUMBER_TIMENUMBER.wav
{.is-info}


**Answer:**
> We currently don't know the answer.
{.is-danger}

[^1]: [How to install Wallace Toolbox](/development/webide) on KaiOS using WebIDE
