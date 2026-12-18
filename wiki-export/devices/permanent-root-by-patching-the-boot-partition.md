---
title: Permanent root by patching the boot partition
published: false
date: "2026-05-17T16:15:15.834Z"
dateCreated: "2026-05-12T09:26:07.234Z"
authors:
  - "Bùi Minh Đức"
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 176
  path: devices/permanent-root-by-patching-the-boot-partition
  hash: f5c771288f1913fabfe68e7947d0a65636c20ca2
---

> I last updated this guide in September 2025. Since then a couple of things have changed, and this guide needs to be updated:
> - [ ] Python changed their installation method on Windows starting with Python 3.14
> - [ ] Discord reported the Debian image used by 8k-boot-patcher needs to be updated
> - [ ] May not work on newer versions of Python?

Applies to: 

- Nokia 8000 4G (nokia-sparkler);
- Nokia 6300 4G (nokia-leo, excluding the TA-1324 model);
- Nokia 2720 Flip (nokia-beatles, build version 30.00.17.05 and later);
- Nokia 800 Tough (nokia-coconut, build version 30.00.17.05 and later);
- Alcatel Go Flip 3/SMARTFLIP (alcatel-4052, all carrier variants)

For other Qualcomm-based and Spreadtrum-based devices, see Devices with Qualcomm or Spreadtrum chipset.

---

Back in 2020, WhatsApp and KaiOS Technologies announced that users on selected KaiOS versions would soon be able to securely make and receive voice calls within WhatsApp. To make encrypted calls possible, the work involved strengthening the security of the operating system. A kernel security module called SELinux would be set to Enforcing mode on `user` builds.

SELinux operates in two modes, Enforcing and Permissive. In Enforcing mode, SELinux actively checks for and denies any system modifications, whether done by the user or system, that aren’t permitted in its predefined rules. This includes executing commands as root. Any changes you make to the system would be reverted once you restart your device. Permissive mode, on the other hand, tells SELinux to only log prohibited modifications but doesn't block them.[^1]

Getting non-KaiStore apps to install on those versions is also heavily restricted. On devices running KaiOS 2.5.4, such as the Nokia 6300 4G and the Nokia 8000 4G, when you try to install apps that require `embed-apps`, `embed-widget` or `engmode-extension` permissions, WebIDE and gdeploy will throw an error[^2]:

```
~/Downloads/gdeploy$ gdeploy install ../wallace-toolbox/
GDEPLOY
-------
installationFailed: Installing apps with any of these permissions is forbidden: embed-apps,engmode-extension,embed-widgets
    at /home/bananahackers/Downloads/gdeploy/node_modules/node-firefox-connect/node_modules/firefox-client/lib/client-methods.js:70:19
    at Client.handleMessage (/home/bananahackers/Downloads/gdeploy/node_modules/node-firefox-connect/node_modules/firefox-client/lib/client.js:161:7)
    at Client.readMessage (/home/bananahackers/Downloads/gdeploy/node_modules/node-firefox-connect/node_modules/firefox-client/lib/client.js:220:10)
    at Client.onData (/home/bananahackers/Downloads/gdeploy/node_modules/node-firefox-connect/node_modules/firefox-client/lib/client.js:186:16)
    at Socket.emit (events.js:314:20)
    at addChunk (_stream_readable.js:297:12)
    at readableAddChunk (_stream_readable.js:272:9)
    at Socket.Readable.push (_stream_readable.js:213:10)
    at TCP.onStreamRead (internal/stream_base_commons.js:188:23)
```

BananaHackers apps, like Wallace Toolbox, telnetd and ADBroot, depend on those permissions for deeper system control. This permission block is defined by the `devtools.apps.forbidden-permissions` Device Preference flag, which SELinux checks and reset on each boot.

On KaiOS 2.5.2.2 devices, the situation is worse as you cannot connect to WebIDE or DevTools at all.

In this guide, you will go through the process of editing the boot partition where the kernel resides, setting SELinux to Permissive mode, and changing certain boot flags to allow full debugging access.

Do set aside enough time for yourself to complete this guide; this will take around 15 minutes to an hour.

> Proceeding with this guide will set SELinux to Permissive mode, which in turn disables voice calls in WhatsApp, and may prevent you from receiving incremental over-the-air updates. If you keep a copy of the original boot image, you can overwrite the modified partition and revert all changes, as I'll explain in the last part of the guide. But you may still permanently brick your phone if you make any mistake during the process.
>
> Be sure to [back up your data](/backup) before proceeding.
>
> In most situations, you don't need to root your phone to remove preinstalled apps or change system settings. Instead, you can use [this fork of Luxferre's AppBuster](https://github.com/bananahackers/AppBuster) to hide preinstalled apps from the launcher rather than deleting them. [CrossTweak](https://gitlab.com/suborg/crosstweak) is an alternative to Wallace Toolbox that doesn't require `engmode-extension` and can be used on KaiOS 2.5.4 phones.
{.is-warning}

## What we need

- a Nokia 6300 4G (excl. TA-1324), Nokia 8000 4G, Nokia 2720 Flip, Nokia 800 Tough or an Alcatel Go Flip 3/SMARTFLIP;
- a physical computer with working Internet connection, which you have administrator privileges;
	- Setting up on a virtual machine, unless you can forward the USB connection of the device to the VM, is not encouraged.
- a USB cable capable of transferring data (EDL cables should also work);
- EDL loader for your phone: [6300 4G and 8000 4G](https://edl.bananahackers.net/loaders/8k.mbn), [2720 Flip](https://edl.bananahackers.net/loaders/2720.mbn), [800 Tough](https://edl.bananahackers.net/loaders/800t.mbn), or Go Flip 3 ([AT&T/Cricket](https://github.com/programmer-collection/alcatel/blob/master/Gflip3_ATT/Gflip3_ATT_NPRG.mbn), [T-Mobile/Metro/Rogers](https://github.com/programmer-collection/alcatel/blob/master/Gflip3_TMO/Gflip3_TMO_NPRG.mbn));
- edl.py to read and write system partitions in [EDL mode](/guides/boot/edl):
	- for the 6300 4G and 8000 4G: [bkerler’s edl.py](https://github.com/bkerler/edl/archive/refs/heads/master.zip)
  - for the 2720 Flip, 800 Tough and Go Flip 3: [andybalholm's fork of bkerler's edl.py](https://github.com/andybalholm/edl/archive/refs/heads/master.zip)
  - QFIL or Qualcomm Product Support Tools (QPST) won't be covered in this guide, however you can use those tools if you're more comfortable with them.
  
  Make sure to use the correct tool for your device to avoid errors when reading the different partition table format.
  
  For the sake of convenience, move the MBN file to the root of the `edl-master` folder. If you need to have the file in another folder, change the directory path for each command in this guide accordingly.
  
- Python 3 and `pip` for edl.py to work; setup guides can be found for each operating system below
	- Python 2.7 bundled with macOS 10.8 to 12 is NOT recommended for following this guide.
	- tip: On macOS and Linux, you can use Homebrew or your package manager of choice to set up Python, ADB, `libusb` and dependencies for edl.py.
  
Windows users using andybalholm’s edl.py also need to download/install:

- Qualcomm driver for your computer to see the phone in EDL mode (included in the Drivers folder when extracting the tool);
- latest version of [Zadig](https://github.com/pbatard/libwdi/releases/latest) to configure `WinUSB` or `libusbK` drivers

**If you’re going the Automatic patching with 8k-boot-patcher route (recommended for more recent computers):**

- [Git](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git) to clone/download the repository of the patcher tool to your computer;
- Docker Compose to provide the environment for the patcher tool to work (included in [Docker Desktop](https://docs.docker.com/compose/install))
- Windows: 2nd version of Windows Subsystem for Linux with the [Linux kernel update package](https://learn.microsoft.com/en-us/windows/wsl/install-manual#step-4---download-the-linux-kernel-update-package) installed (to install WSL2, turn on VT-x virtualization in BIOS, then open Command Prompt with administrative rights and run `wsl --install`)

**If you’re going the Manual patching with Android Image Kitchen route:**

- Android Image Kitchen version 3.8 ([Windows](https://forum.xda-developers.com/attachments/android-image-kitchen-v3-8-win32-zip.5300919), [macOS/Linux](https://forum.xda-developers.com/attachments/aik-linux-v3-8-all-tar-gz.5300923))
- on Windows 10 pre-1809 and older versions of Windows: [Notepad++](https://notepad-plus-plus.org/downloads) to edit files while preserving line endings
- (optional) [Java Runtime Environment](https://www.java.com/en/download) to properly sign the boot image with AVBv1

## Part 1: Setting up the environment for edl.py

### Linux

> `#` indicates the command must be run with elevated rights. Replace `#` with whatever command your system uses for elevated privileges (`sudo`, `doas`, `pkexec`, `su -c` etc.)
{.is-info}

Open a shell prompt and install the latest version of Python 3, `pip`, ADB and Git from your package manager of choice, then install the dependencies for edl.py from PyPI:

- Debian/Ubuntu-based distributions:
	```
  # apt install python3 python3-pip python3-venv android-sdk-platform-tools git liblzma
  ```
  
- Fedora, CentOS, RHEL:
	```
  # dnf install python3 python3-pip python3-virtualenv android-tools git xz
  ```
  
- Arch-based distributions:
	```
  # pacman -S python python-pip android-tools git xz
	```
  
- Gentoo:
	```
  # emerge -aq dev-util/android-tools dev-vcs/git dev-python/pip
	```
  
Clone/download the content of bkerler's EDL or andybalholm's EDL tool repository, depending on your device:

- bkerler's EDL:
	```bash
  git clone https://github.com/bkerler/edl.git && cd edl && \
	git submodule update --init --recursive
	```
  
- andybalholm's EDL:
	```bash
  git clone https://github.com/andybalholm/edl.git && cd edl
  ```
  
Per [PEP 668](https://peps.python.org/pep-0668/), Python 3.11 and later now enforce using virtual environments to install packages with `pip`. If you try to install PyPI packages with `pip install` at this point, it will [cause an `externally-managed-environment` error](https://stackoverflow.com/questions/75608323/how-do-i-solve-error-externally-managed-environment-every-time-i-use-pip-3). To install the dependencies for edl.py, create a `.venv` directory to host a new virtual environment, then activate it:

```shell
python3 -m venv .venv && source .venv/bin/activate
```

Download and install the dependencies for edl.py from PyPI, using `pip`:

- bkerler's EDL:
	```
  pip3 install -r requirements.txt
  ```
  
- andybalholm's EDL:
	```
  pip3 install pyusb pyserial keystone-engine capstone docopt setuptools
  ```
  
> If you were following an older revision of this guide and stuck at `ModuleNotFoundError: No module named 'distutils'`, starting with Python 3.12, `distutils`, which is a dependency of `capstone`, has been deprecated and removed (see Python documentation page [What’s New In Python 3.10](https://docs.python.org/3.10/whatsnew/3.10.html#distutils)). It has now been superceded by the third-party package `setuptools`, which you can install from PyPI with `pip3 install setuptools`.
{.is-info}

If you have any problems seeing your phone on Debian/Ubuntu-based distros, append `blacklist qcserial` in `/etc/modprobe.d/blacklist.conf`, and copy `51-edl.rules` and `50-android.rules` from the Drivers folder (root of the edl directory if you have andybalholm’s edl.py) to `/etc/udev/rules.d`:

```
# echo "blacklist qcserial" > /etc/modprobe.d/blacklist.conf && \
  cp Drivers/51-edl.rules Drivers/50-android.rules /etc/udev/rules.d
```

On some Linux distributions, you may need to [temporarily disable ModemManager](https://www.96boards.org/documentation/consumer/guides/qdl.md.html#make-sure-that-modemmanager-is-not-running) before connecting your phone. ModemManager is a tool which handles mobile broadband connections. When you connect your phone in EDL mode, it might identify the phone as a Qualcomm modem and try to configure the device, which might interfere with edl.py.

- systemd-based systems (try this first):
	```
	# systemctl stop ModemManager.service
	```

- OpenRC-based systems:
	```
	# rc-service modemmanager stop
	```
  
For bkerler's edl, build and install the `edl` executable within the virtual environment:

```bash
python3 setup.py build && sudo python3 setup.py install
```

Switch your phone to EDL mode and connect it to your computer. Either:

- if your phone is on, dial `*#*#33284#*#*` to turn on debugging mode, and run `adb reboot edl` at the shell prompt;
- if your phone is off, press and hold <kbd>*</kbd> and <kbd>#</kbd> (6300 4G and 8000 4G), both volume buttons (2720 Flip, Go Flip 3/SMARTFLIP) or <kbd>D-Pad Up</kbd> and <kbd>D-Pad Down</kbd> (800 Tough) at the same time while inserting the USB cable to the phone.

In both cases, the screen should flash the 'enabled by KaiOS' logo then become blank. This is normal behaviour letting you know your phone is in EDL mode and you can proceed.

### macOS

Follow the instructions to install [Homebrew](https://brew.sh) on its homepage.

Download and install the Android SDK Platform Tools package, latest version of Python 3, `libusb` and Git formulae:

```
brew install python android-platform-tools libusb git
```

Clone/download the content of bkerler's EDL or andybalholm's EDL tool repository, depending on your device:

- bkerler's EDL:
	```bash
  git clone https://github.com/bkerler/edl.git && cd edl && \
	git submodule update --init --recursive
	```
  
- andybalholm's EDL:
	```bash
  git clone https://github.com/andybalholm/edl.git && cd edl
  ```
  
Per [PEP 668](https://peps.python.org/pep-0668/), Python 3.11 and later now enforce using virtual environments to install packages with `pip`. If you try to install PyPI packages with `pip install` at this point, it will [cause an `externally-managed-environment` error](https://stackoverflow.com/questions/75608323/how-do-i-solve-error-externally-managed-environment-every-time-i-use-pip-3). To install the dependencies for edl.py, create a `.venv` directory to host a new virtual environment, then activate it:

```shell
python3 -m venv .venv && source .venv/bin/activate
```

Download and install the dependencies for edl.py from PyPI, using `pip`:

- bkerler's EDL:
	```
  pip3 install -r requirements.txt
  ```
  
- andybalholm's EDL:
	```
  pip3 install pyusb pyserial keystone-engine capstone docopt setuptools
  ```

For bkerler's edl, build and install the `edl` executable within the virtual environment:

```bash
python3 setup.py build && sudo python3 setup.py install
```

Switch your phone to EDL mode and connect it to your computer. Either:

- if your phone is on, dial `*#*#33284#*#*` to turn on debugging mode, and run `adb reboot edl` at the shell prompt;
- if your phone is off, press and hold <kbd>*</kbd> and <kbd>#</kbd> (6300 4G and 8000 4G), both volume buttons (2720 Flip, Go Flip 3/SMARTFLIP) or <kbd>D-Pad Up</kbd> and <kbd>D-Pad Down</kbd> (800 Tough) at the same time while inserting the USB cable to the phone.

In both cases, the screen should flash the 'enabled by KaiOS' logo then become blank. This is normal behaviour letting you know your phone is in EDL mode and you can proceed.

### Windows

1. Head over to [Python's official download page for Windows](https://www.python.org/downloads/windows) and download the correct installer for your architecture (if you’re in doubt select amd64/x86_64), or download the latest version of Python from [Microsoft Store](ms-windows-store://publisher/?name=Python%20Software%20Foundation).
  
   If you're downloading from Microsoft Store, skip to step 4.
   
2. Proceed with installing Python as usual. If you choose to customise your installation, include `pip` and tick _Add Python to environment variables_. Don’t forget to tick the box next to "Add python.exe to PATH" to add Python as a global [environment variable](https://en.wikipedia.org/wiki/Environment_variable), otherwise you'll have a hard time using Python to run scripts later on.

3. On Windows 10/11, typing `python` or `python3` within Command Prompt/Windows Terminal will run the Microsoft Store version. To override this default, toggle off App Installer (python.exe) and App Installer (python3.exe) under: 

	 - Windows 10: Settings &rarr; Apps &rarr; [Apps & features](ms-settings:appsfeatures) &rarr; App execution aliases
   - Windows 11: Settings &rarr; Apps &rarr; Advanced app settings &rarr; App execution aliases
   
4. Download and install [Git](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git) so we can clone/download the EDL tool repository (default configuration is good). If you're using Windows 10 or later and have [App Installer](ms-windows-store://pdp?hl=en-us&gl=us&productid=9nblggh4nns1) installed, you can do so with `winget`:

	 ```
   winget install --id Git.Git -e --source winget
	 ```

5. Clone/download the content of bkerler's EDL or andybalholm's EDL tool repository, depending on your device, then create a Python virtual environment and install the dependencies for edl.py from PyPI:

	 bkerler's EDL: 
  	```shell
    git clone https://github.com/bkerler/edl.git && cd edl && ^
		git submodule update --init --recursive && ^
		python3 -m venv .venv && .\.venv\Scripts\activate.bat && ^
		pip3 install -r requirements.txt && ^
		pip3 install setuptools
    ```
    
   andybalholm's EDL:
  	```shell
    git clone https://github.com/andybalholm/edl.git && cd edl && ^
		python3 -m venv .venv && .\.venv\Scripts\activate.bat && ^
		pip3 install pyusb pyserial capstone keystone-engine docopt setuptools
    ```
    
   Please see above for the explanation on why a Python virtual environment is now necessary.
    
6. Extract the previously downloaded EDL package, open Drivers, Windows and run [`Qualcomm_Diag_QD_Loader_2016_driver.exe`](https://raw.githubusercontent.com/andybalholm/edl/refs/heads/master/Drivers/Qualcomm_Diag_QD_Loader_2016_driver.exe) with administrator rights. Proceed with installation and leave everything as default, restart the computer if it prompts you to do so.

7. Switch your phone to EDL mode and connect it to your computer. Either:

	 - if your phone is on, dial `*#*#33284#*#*` to turn on debugging mode, and run `adb reboot edl` at the shell prompt;
   - if your phone is off, press and hold <kbd>*</kbd> and <kbd>#</kbd> (6300 4G and 8000 4G), both volume buttons (2720 Flip, Go Flip 3/SMARTFLIP) or <kbd>D-Pad Up</kbd> and <kbd>D-Pad Down</kbd> (800 Tough) at the same time while inserting the USB cable to the phone.

   In both cases, the screen should flash the 'enabled by KaiOS' logo then become blank. This is normal behaviour letting you know your phone is in EDL mode and you can proceed.
   
8. To replace the installed `qcusbser` driver with the WinUSB (libusb) driver for use with edl.py, download and open [Zadig](https://github.com/pbatard/libwdi/releases/latest) (do NOT use the version included in the EDL package). Select Options in the menu bar, tick List All Devices and select `QHSUSB__BULK` (your device in EDL mode) in the main dropdown menu.

   In the target driver box, to which the green arrow is pointing, click the up/down arrows until you see `WinUSB (v6.1.7600.16385)` (for bkerler’s edl.py) or `libusbK (v3.2.0.0)` (for andybalholm’s edl.py), then click Replace Driver.
   
> Windows will automatically create restore points on driver installation, as Zadig suggests in its tooltip. On older computers, this might cause issues with driver configuration process being lengthened past the 5-minute mark. If Zadig aborts the process and hangs, kill Zadig with Task Manager, remove and re-insert the battery on the phone to exit and re-enter EDL mode, then try to install again. (seems to be improved with Zadig 2.9)
> 
> A previous version of this guide recommended using `libusb-win32 (v1.2.7.3)` or `libusb0 (v1.2.5.0)` as the target driver, both of which are later considered less reliable and may cause errors such as `'usb.core.USBError: [Errno None] b'libusb0-dll:err [_usb_reap_async] timeout error\n'`
{.is-info}

9. If you’re configuring the driver for the first time, a "USB Device Not Recognised" pop-up may appear. Exit EDL mode by removing and re-inserting the battery, then turn on the phone in EDL mode again.

## Part 2: Obtaining the boot partition

### Nokia 8000 4G and Nokia 6300 4G with bkerler's edl.py

### Nokia 2720 Flip, Nokia 800 Tough and Alcatel Go Flip 3/SMARTFLIP with andybalholm's edl.py

> If you experience errors such as
> ```
> AttributeError: 'gpt' object has no attribute 'partentries'. Did you mean: 'num_part_entries'?
> ```
> or
> ```
> TypeError: a bytes-like object is required, not 'str'
> ```
> make sure you have used the correct EDL tool!
{.is-info}

## Part 3: Patching the boot partition

### Automatic patching with `8k-boot-patcher`

### Manual patching with Android Image Kitchen

## Part 4: Flashing the modified boot partition

## Next steps

[^1]: You can read more about SELinux on [LineageOS's engineering blog](https://lineageos.org/engineering/HowTo-SELinux/).
[^2]: Kudos to @saanaito in r/KaiOS Discord server for the console snippet.
