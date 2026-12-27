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
locale: en
wikijs:
  id: 111
  path: beautify-javascript-files
---

You can use several tools, online and offline to beautify a Javascript file making it easier to read and edit.

If you already have NodeJS installed, you can use `prettier` which is used in various web apps(KaiOS or otherwise) to make the code "pretty". To install it globally:

```shell
npm i prettier -g
```

To use it on some file:

```shell
npx prettier --write file.js
```

or to use it on all files in the current directory, including CSS and HTML to make them pretty:

```shell
npx prettier --write .
```

## Online tools

Use your favourite search engine to find an online tool(e.g. "javascript beautifier")
