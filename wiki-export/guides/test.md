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
  - guide
editor: code
contentType: html
locale: en
wikijs:
  id: 180
  path: guides/test
  hash: "614a2ec1b8ce2bae0a7b0a60e2bda6483d435493"
---


<main class="guide">

  <h1>Remove Pre-installed Apps on KaiOS 3.x</h1>

  <p>
    Since the beginning of KaiOS, there have been many unnecessary
    pre-installed applications that the majority of KaiOS users
    never open.
  </p>

  <p>
    KaiOS 3 is no exception. The problem, as it has always been
    with KaiOS 3, is that there seemed to be no way to remove
    these applications without full root. But we found a way!
  </p>

  <p>
    Currently, the only easy route to disabling pre-installed
    apps is through JScalated, an advanced exploit toolkit for
    KaiOS 3 devices. It runs from the web browser and has many
    features, such as:
  </p>

  <ul>
    <li>
      <a href="https://bananahackers.net/JScalated">
        Enable ADB
      </a>
    </li>
    <li>
      <a href="https://bananahackers.net/JScalated">
        Enable WebIDE
      </a>
    </li>
  </ul>

  <p>
    For more information on the toolkit, visit
    <a href="https://kaios.dev">KaiOS.dev</a>.
  </p>

  <aside class="warning" style="
    background-color: #FFF1DB;
    color: #92400E;
    border-left: 4px solid #D97706;
    padding: 16px;
    border-radius: 8px;
    margin: 16px 0;
  ">
    <h2 style="color: #92400E;">Disclaimer</h2>
    <p>
      The following guide does not modify the /system partition
      of the device. However, modifications to KaiOS's core apps,
      such as the System app or the Launcher, can result in a
      temporary soft brick, requiring a factory data reset for
      the device to function correctly again.
    </p>
  </aside>

  <section class="step" id="step-0">

    <h2>Verify Your Device Is Running KaiOS 3.x</h2>

    <p>
      Go to your Settings app and use the right arrow key to
      navigate to the Device tab.
    </p>

    <p>
      Select Device Information, then go to Software.
      It should say KaiOS 3.x. If it says 2.x, 1.0, or 4.0,
      abort this guide, as it will not work on your device.
    </p>

  </section>

  <section class="step" id="step-1">

    <h2>Run JScalated</h2>

    <p>
      From your home screen, click the center OK button and
      navigate to your device's browser.
    </p>

    <p>
      Ensure that you can access the URL search bar by clicking
      the top-right option key on the flip phone and looking
      for a magnifying glass icon.
    </p>

    <p>
      Navigate to the magnifying glass icon and select it.
    </p>

    <p>
      <em>
        The device should now display a search engine input.
      </em>
    </p>

    <p>Enter the following website address:</p>

    <pre><code>jscalated.netlify.app</code></pre>

    <p>
      The page should display a website with buttons and text
      styled in blue, gray, and green.
    </p>

    <p>
      If it instead displays an HTTP 404 error, the website
      may not be reachable in your region.
    </p>

    <p>
      Click the blue button titled
      <strong>Load JScalated</strong>.
    </p>

    <p>
      The button stages a script inside the system.localhost
      page that lies dormant until triggered.
    </p>

    <aside class="warning" style="
      background-color: #FFF1DB;
      color: #92400E;
      border-left: 4px solid #D97706;
      padding: 16px;
      border-radius: 8px;
      margin: 16px 0;
    ">
      <p style="color: #92400E; margin: 0;">
        <strong>DO NOT NAVIGATE AWAY!</strong>
      </p>
    </aside>

    <p>
      Next, type the first of two JavaScript commands:
    </p>

    <pre><code>javascript:document.createElement('script')</code></pre>

    <p>
      Lastly, type this command to execute the dormant script.
      This will trigger the tool.
    </p>

    <pre><code>javascript:document.write(name)</code></pre>

    <aside class="note" style="
      background-color: #EAF3FF;
      color: #1E40AF;
      border-left: 4px solid #2563EB;
      padding: 16px;
      border-radius: 8px;
      margin: 16px 0;
    ">
      <p style="color: #1E40AF; margin: 0;">
        <strong>Note:</strong>
        Do not leave the browser after the tool has been
        triggered until you are finished making your
        customizations, as it will not reload unless you
        stage the tool again.
      </p>
    </aside>

  </section>

  <section class="step" id="step-2">

    <h2>Remove the Pre-installed Apps</h2>

    <p>
      Once the tool has loaded, the page should display a
      button that says <strong>Enable ADB</strong>.
    </p>

    <!-- JScalated screenshot -->

    <figure style="
      margin: 20px 0;
      padding: 12px;
      text-align: center;
      background-color: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
    ">
      <img
        src="/img_0126.png"
        alt="JScalated interface showing the app management tools"
        style="
          display: block;
          width: 100%;
          max-width: 360px;
          height: auto;
          margin: 0 auto;
          border: 1px solid #CBD5E1;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        "
      />

      <figcaption style="
        margin-top: 10px;
        font-size: 0.9em;
        color: #64748B;
      ">
        JScalated interface
      </figcaption>
    </figure>

    <h3>Refresh the Installed Apps</h3>

    <p>
      Use the cursor to scroll down until you see the button
      labeled <strong>Refresh Installed Apps</strong>.
      Click it, and after the app list has refreshed, select
      the button below it to open the app selector.
    </p>

    <p>
      Select the unwanted application from the list.
    </p>

    <aside class="warning" style="
      background-color: #FFF1DB;
      color: #92400E;
      border-left: 4px solid #D97706;
      padding: 16px;
      border-radius: 8px;
      margin: 16px 0;
    ">
      <p style="color: #92400E; margin: 0;">
        <strong>Warning:</strong>
        Core apps are blocked from being disabled by JScalated.
        However, it is possible to remove or modify them by
        enabling WebIDE to get a B2G root shell.
        Modifying core apps can result in a soft brick.
      </p>
    </aside>

    <h3>Disable the Selected App</h3>

    <p>
      After selecting the unwanted app, use the cursor again
      to select the checkbox if you have chosen a
      <strong>Caution</strong> app.
    </p>

    <p>
      Then, click the button labeled
      <strong>Disable Selected App</strong>.
      The app's status should now be
      <strong>Disabled</strong>.
    </p>

    <h3>Reboot Your Device</h3>

    <p>
      Reboot the phone. The app is now disabled and will
      remain disabled across reboots.
    </p>

    <aside class="note" style="
      background-color: #EAF3FF;
      color: #1E40AF;
      border-left: 4px solid #2563EB;
      padding: 16px;
      border-radius: 8px;
      margin: 16px 0;
    ">
      <p style="color: #1E40AF; margin: 0;">
        <strong>Note:</strong>
        If you ever want to restore the disabled app,
        you can use JScalated to re-enable it or
        perform a factory data reset.
      </p>
    </aside>

  </section>

</main>
