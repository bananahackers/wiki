---
title: webAcitivity-snippets
description: KaiOS-3 webActivity
published: true
date: "2023-01-08T22:26:16.898Z"
dateCreated: "2023-01-08T22:26:13.325Z"
authors:
  - John-David Deubl
tags:
  - snippet
  - kaios-3
locale: en
wikijs:
  id: 117
  path: webAcitivity-snippets
---

# share
```JS  try {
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
    } catch (e) {}```
