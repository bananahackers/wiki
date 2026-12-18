---
title: Smooth center scrolling
published: true
date: "2021-12-17T18:43:12.118Z"
dateCreated: "2021-10-03T07:48:59.806Z"
authors:
  - John-David Deubl
  - Farooq Karimi Zadeh
tags:
  - snippet
  - javascript
  - scrolling
  - js
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 98
  path: development/smooth-center-scrolling
  hash: "22d3f20d58cf228c2836a2bb99de1068ad399357"
---

```Javascript
// smooth center scrolling
const rect = document.activeElement.getBoundingClientRect();
const elY = rect.top - document.body.getBoundingClientRect().top + rect.height / 2;

document.activeElement.parentNode.scrollBy({
  left: 0,
  top: elY - window.innerHeight / 2,
  behavior: "smooth",
});
```

> Snippet by Jip [2720]  
{.is-info}
