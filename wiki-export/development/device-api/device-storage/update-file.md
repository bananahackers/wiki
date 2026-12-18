---
title: update file
published: true
date: "2022-12-05T11:40:45.048Z"
dateCreated: "2021-10-03T08:17:35.589Z"
authors:
  - John-David Deubl
  - Farooq Karimi Zadeh
tags:
  - snippet
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 100
  path: development/device-api/device-storage/update-file
  hash: b06b9a6248e709ae42dfd987726589b15d9f2701
---

```Javascript
const fileName = data.filePath;
const backupFileName = `${fileName}.opmltbackup`;

// Backup original file
const origXml = convertFileToXMLString(originalData);
await saveFile(backupFileName, new Blob([origXml], { type: 'text/xml' }));
await deleteFile(fileName);

// Save new file
const newXml = convertFileToXMLString(data);
await saveFile(fileName, new Blob([newXml], { type: 'text/xml' }));

// Cleanup
await deleteFile(backupFileName);
```
