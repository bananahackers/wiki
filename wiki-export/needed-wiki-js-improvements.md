---
title: "Wikijs bugs & improvement ideas"
description: "We have found some things that are missing or don't quite work the way you'd expect. Here you can find our report on them."
published: true
date: "2021-03-05T10:12:50.162Z"
dateCreated: "2020-11-03T18:30:11.272Z"
authors:
  - "4Omin"
  - Farooq Karimi Zadeh
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 57
  path: needed-wiki-js-improvements
  hash: "1b06ec732aaa48823c7d97b3f219c191d0656cbb"
---

Here we can collect ideas and bugs we found and track their state.


Url for Bugs/Issues/Feature Requests: https://github.com/Requarks/wiki/issues
Url for Feature Requests: https://wiki.js.org/feedback/

When adding something here make sure to follow the following template:
```
## [Short Title]
|||
------|--------------------
State | needs investigation; fixed in next version; issue filed; someone works on the issue
Issue | Link to issue's page on wikijs is applicable
Feature proposal | Link to feature proposal on wikijs is applicable

### Description

### Expected

### Actual

### Progress
```

-> needs investigation need to check what the state really is.

# Bugs
Somthing isn't working as it should.


## User can not edit nor delete own comments
|||
------|--------------------
State | Reported
Issue | https://requarks.canny.io/wiki/p/more-granular-comment-permissions
Extra actions | Please go upvote the issue!

### Expected
User can delete and modify own comments with the included comment provider.

### Actual
The user can't modify/delete their own comments unless they have the moderator rights to modify/delete all comments.

### Progress
- 4Omin, 3 Nov 2020: Found bug, disabled comments in this wiki for now until this is fixed.


## Bookmark doesn't do anything
|||
------|--------------------
State | needs investigation
Issue | ?

### Expected
Not sure what it should do but it schould do something

### Actual
Bookmark button in the sidebar does nothing.

### Progress
- 4Omin, 3 Nov 2020: Found bug.


## Admin: Git storage Provider
|||
------|--------------------
State | needs investigation
Issue | ?

### Expected
Show only relevant fields.

### Actual
Fields for both authentication and ssh key location are always shown.

### Progress
- 4Omin, 3 Nov 2020: Found bug.


## Anchor Links don't change location in URL bar
|||
------|--------------------
State | needs investigation
Issue | ?

### Expected
Append #anchor to the Site url.

### Actual
header anchor ¶ icon button just scrolls to the anchor but doesn't change the url in the url bar. This is due to this js code that calls `event.preventDefault()`:
```js
e => {
  e.preventDefault(), e.stopPropagation(), this.$vuetify.goTo(decodeURIComponent(e.target.hash), this.scrollOpts)
}
```

### Progress
- strukturart, 3 Nov 2020: Found bug.

# Ideas and wanted Features

## Show full titles(in multiple lines) in TOC

|||
------|--------------------
State | Reported
Issue | https://requarks.canny.io/wiki/p/show-titles-in-toc-in-multiple-lines

### Progress
 - Found by Farooq some time in 2020
 - Farooq reported this(2020-12-29)

## Suggest changes to pages -> for new users that don't have permission to change the site yet

|||
------|--------------------
State | Reported
Issue | https://requarks.canny.io/wiki/p/the-ability-to-suggest-changes-to-a-page https://requarks.canny.io/wiki/p/page-approval-function

### Progress
 - Found by 4Omin some time in 2020
 - Farooq reported this (2020-12-29)

## Switch between dark and light for users without an account

|||
-----|-------
State | Reported
Issue | https://requarks.canny.io/wiki/p/switch-between-themes-without-registration
Extra actions | Please go and upvote this issue!
# One-liners
quick things we haven't put in the format above yet.

- FR - git sync - Add option to hide user email from commits (gituser) (maybe use another userid or sth.)
- FR -> user pages (Do we even need such a feature? Each user could create themselves a page in `/users/` --Farooq)
- FR .
- Improve rendering speed
- FR Render queue? (improve performance on weaker servers)
