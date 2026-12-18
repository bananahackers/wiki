---
title: mozActivity and webActivity
description: "Sharing, selecting, and viewing data cross-app with Web Activities and deep links"
published: true
date: "2024-08-04T16:21:53.343Z"
dateCreated: "2021-08-23T08:40:56.361Z"
authors:
  - John-David Deubl
  - "Bùi Minh Đức"
tags:
  - snippet
  - mozactivity
  - webactivity
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 96
  path: development/mozActivity-webActivity
  hash: "4c51ff7711f0c67790a335b9567e0d28c95e00fc"
---

Given that KaiOS is designed to run on budget, strictly low-powered hardware, with as little as 256MB of RAM, multitasking with two or more apps at once is somewhat extraordinary for KaiOS phones. Yet, apps can communicate well with each other and work together to ease you through tasks. How can they do that?

From the very first day you bought the phone and set up Google Maps, it asked you to open the Settings app and allow GPS permission to determine your location. When you pressed OK, the app forwarded you to *exactly* the App Permissions menu in the Settings app, where you could easily grant Maps access to your GPS.

This is where the magic of `mozActivity` and `webActivity` comes in. mozActivity on Firefox OS and KaiOS 2.5, and webActivity on KaiOS 3 and later, are APIs that let apps communicate, share, view and perform actions with each other.

```js
let openURL = new MozActivity({
	name: "view",
	data: {
		type: "url",
		url: "https://kaios.dev"
  }
});

openURL.onsuccess = () =>
	console.log('Opened!');
openURL.onerror = () =>
	console.warn('Error!');
```

```js
const openSettings = function() {
	let activity = new MozActivity({
  	name: "configure",
    data: {
    	target: "device",
      section: "connectivity-settings",
    },
  });
  
  activity.onsuccess = function() {
  	// Do something here
  };
  
  activity.onerror = function() {
    console.log("Error occurred: " + this.error);
  };
};
```

<!-- There is no multitasking in KaiOs so far, so it is sometimes useful to open system apps from an app without having to leave it.

Certain sections of the settings can be opened directly.The value of data.target is always "device" the section is defined in data.section.

Sections
+ geolocation
+ connectivity-settings
+ wifi



  ```const openSettings = function () {
    let activity = new MozActivity({
      name: "configure",
      data: {
        target: "device",
        section: "connectivity-settings",
      },
    });

    activity.onsuccess = function () {
      console.log("successfully");
    };

    activity.onerror = function () {
      console.log("The activity encounter en error: " + this.error);
    };
  };``` -->
