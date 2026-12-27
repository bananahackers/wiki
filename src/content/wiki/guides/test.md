---
title: Remove Preinstalled Apps on KaiOS 3.x
description: A guide to the removal of bloatware and unwanted applications on KaiOS 3.x
published: true
date: "2026-10-26T09:24:44.119Z"
dateCreated: "2026-10-24T01:20:52.632Z"
authors:
  - crazedup
  - "Bùi Minh Đức"
tags:
  - kaios-3
locale: en
wikijs:
  id: 180
  path: guides/test
---

Since the beginning of KaiOS, there have been many unnecessary pre-installed applications that the majority of KaiOS users never open.

KaiOS 3 is no exception. The problem, as it has always been with KaiOS 3, is that there seemed to be no way to remove these applications without full root. But we found a way!

Currently, the only easy route to disabling pre-installed apps is through JScalated, an advanced exploit toolkit for KaiOS 3 devices. It runs from the web browser and has many features, such as:

- [Enable ADB](https://bananahackers.net/JScalated)
- [Enable WebIDE](https://bananahackers.net/JScalated)

For more information on the toolkit, visit [KaiOS.dev](https://kaios.dev).

> ## Disclaimer {#disclaimer}
>
> The following guide does not modify the /system partition of the device. However, modifications to KaiOS's core apps, such as the System app or the Launcher, can result in a temporary soft brick, requiring a factory data reset for the device to function correctly again.
{.is-warning}

## Verify Your Device Is Running KaiOS 3.x {#verify-your-device-is-running-kaios-3x}

Go to your Settings app and use the right arrow key to navigate to the Device tab.

Select Device Information, then go to Software. It should say KaiOS 3.x. If it says 2.x, 1.0, or 4.0, abort this guide, as it will not work on your device.

## Run JScalated {#run-jscalated}

From your home screen, click the center OK button and navigate to your device's browser.

Ensure that you can access the URL search bar by clicking the top-right option key on the flip phone and looking for a magnifying glass icon.

Navigate to the magnifying glass icon and select it.

*The device should now display a search engine input.*

Enter the following website address:

```
jscalated.netlify.app
```

The page should display a website with buttons and text styled in blue, gray, and green.

If it instead displays an HTTP 404 error, the website may not be reachable in your region.

Click the blue button titled **Load JScalated**.

The button stages a script inside the system.localhost page that lies dormant until triggered.

> **DO NOT NAVIGATE AWAY!**
{.is-warning}

Next, type the first of two JavaScript commands:

```
javascript:document.createElement('script')
```

Lastly, type this command to execute the dormant script. This will trigger the tool.

```
javascript:document.write(name)
```

> **Note:** Do not leave the browser after the tool has been triggered until you are finished making your customizations, as it will not reload unless you stage the tool again.
{.is-info}

## Remove the Pre-installed Apps {#remove-the-pre-installed-apps}

Once the tool has loaded, the page should display a button that says **Enable ADB**.

![JScalated interface showing the app management tools](/img_0126.png){.align-center}

*JScalated interface*
{.text-center}

### Refresh the Installed Apps {#refresh-the-installed-apps}

Use the cursor to scroll down until you see the button labeled **Refresh Installed Apps**. Click it, and after the app list has refreshed, select the button below it to open the app selector.

Select the unwanted application from the list.

> **Warning:** Core apps are blocked from being disabled by JScalated. However, it is possible to remove or modify them by enabling WebIDE to get a B2G root shell. Modifying core apps can result in a soft brick.
{.is-warning}

### Disable the Selected App {#disable-the-selected-app}

After selecting the unwanted app, use the cursor again to select the checkbox if you have chosen a **Caution** app.

Then, click the button labeled **Disable Selected App**. The app's status should now be **Disabled**.

### Reboot Your Device {#reboot-your-device}

Reboot the phone. The app is now disabled and will remain disabled across reboots.

> **Note:** If you ever want to restore the disabled app, you can use JScalated to re-enable it or perform a factory data reset.
{.is-info}
