---
title: notification
published: true
date: "2022-02-04T20:41:36.927Z"
dateCreated: "2022-02-02T17:54:10.916Z"
authors:
  - John-David Deubl
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 106
  path: development/notification
  hash: "36e4b24e3d7fc563bc0bb30356090fd3fd95232a"
---

# basic notification
```JS


  const pushLocalNotification = function (title, body) {
    window.Notification.requestPermission().then((result) => {
      var notification = new window.Notification(title, {
        body: body,
        //requireInteraction: true,
      });

      notification.onerror = function (err) {
        console.log(err);
      };
      notification.onclick = function (event) {
        if (window.navigator.mozApps) {
          var request = window.navigator.mozApps.getSelf();
          request.onsuccess = function () {
            if (request.result) {
              notification.close();
              //open app
              request.result.launch();
            }
          };
        } else {
          window.open(document.location.origin, "_blank");
        }
      };
      notification.onshow = function () {
        // notification.close();
      };
    });
  };```
