---
title: webAcitivity-snippets
published: true
date: "2023-01-18T15:11:21.299Z"
dateCreated: "2023-01-18T15:03:56.526Z"
authors:
  - John-David Deubl
tags:
  - kaios-3.x
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 119
  path: development/webAcitivity-snippets
  hash: c263ee9d5c3227f68dd652d342db9cb3a895cf09
---

## photo
```JS
const photo = function () {


    try {
      let activity = new WebActivity("record", {
        data: {
          type: ["photos", "videos"],
        },
      });
      activity.start().then(
        (rv) => {
          console.log("Results passed back from activity handler:");
          console.log(rv);
        },
        (err) => {
          console.log(err);
        }
      );
    } catch (e) {}
  };
```
  
  
  
## share
  
 ```JS
let share_position = function () {
    let a = "url"
      
    try {
      let activity = new WebActivity("share", { type: "url", url: a });
      activity.start().then(
        (rv) => {
          console.log("Results passed back from activity handler:");
          console.log(rv);
        },
        (err) => {
          console.log(err);
        }
      );
    } catch (e) {}
  };
