---
title: Beautifying Javascript files(and other web files)
published: true
date: "2022-05-08T15:15:26.389Z"
dateCreated: "2022-05-08T15:09:09.697Z"
authors:
  - Farooq Karimi Zadeh
tags:
  - customization
  - guide
  - hack
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 111
  path: beautify-javascript-files
  hash: "388ef239aa77a66c82709953997971c41ef8fc41"
---

You can use several tools, online and offline to beautify a Javascript file making it easier to read and edit.

If you already have NodeJS installed, you can use `prettier` which is used in various web apps(KaiOS or otherwise) to make the code "pretty". To install it globally:

```
npm i prettier -g
```

To use it on some file:

```
npx prettier --write file.js
```

or to use it on all files in the current directory, including CSS and HTML to make them pretty:

```
npx prettier --write .
```

## Online tools

Use your favourite search engine to find an online tool(e.g. "javascript beautifier")
