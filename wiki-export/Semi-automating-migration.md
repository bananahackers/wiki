---
title: Semi automating the migration
published: true
date: "2020-11-06T20:01:52.494Z"
dateCreated: "2020-10-31T19:43:11.692Z"
authors:
  - Farooq Karimi Zadeh
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 41
  path: Semi-automating-migration
  hash: "687fabf6f03d4a555aa0fdd6b6198266143d501d"
---

> For Linux and other Un\*x-like operating systems(like BSDs)
{.is-info}

This guide shows you how to "semi-automate" the progress of tranferring articles from bananahackers.net to this wiki.

## Requirements

You need these softwares installed:
 - `python3`: Installed on most Linux distros
 - `pandoc`: You have to install it for example with APT in Debian based distros: `sudo apt install pandoc`. It is used to convert HTML to Markdown.
 - `xclip`: For working with clipboard(push data to and get data from it)
 - `bash` or similar shell like `zsh`(`fish` is not compatiable I think): On Linux it is usually installed but on BSDs you must probably install it.
 - A graphical web browser. Firefox has been used in this guide.

## Initial steps
1. Fetch [this Python script](https://gist.github.com/farooqkz/4932cc1921bf365daece02e30a8f89ec) and save it as `clean_html.py` somewhere.

2. Open a Terminal Emulator and go to the directory in which you have saved `clean_html.py`

3. In the same Terminal Emulator paste these right into your shell:
```bash
function _bh() {
    xclip -o -selection c |
    python3 clean_html.py |
    pandoc -f html -t markdown --atx-headers |
    grep -v '{.section}' |
    xclip -i -selection c;
}
```

4. Now keep this Terminal open and DO NOT CLOSE IT unless you wish to go these steps again!
## Transferring each article

1. Go to [bananahackers.net](https://bananahackers.net)
2. Select the article which you want to transfer to.
3. Press <kbd>F12</kbd> to show up developer tools.
4. Select Inspector tab and select the HTML node containing only the contents of article **NOT** the side menu.
5. Right click on the HTML node you have selected from and click on Copy > Inner HTML.
6. Select the Terminal which you have opened, type `_bh` and press <kbd>ENTER</kbd>
7. Now you have the Markdown, do whatever must be done on it to fit our wiki styles. e.g. remove useless links and stuff, clean it, use info/success/warning/error blockquotes, ... and save your work in the wiki(Create a new article and paste the Markdown content). As you see in this screenshot, the selected area is blue:

![selecting-the-right-node.png](/selecting-the-right-node.png)

8. Optionally and if you want to bother less later, with a Text editor "Find and replace" common patterns. Like `***` `\*` `\#` `/view/bananahackers` `\"` `\'` `;*` `.*` and ...
> Save the converted Markdown in the wiki in its right place even if you have just converted it without any modification.
> However it is highly recommended that you clean it as much as you can so that the less load will be on others and we can have this migration progress done faster.
{.is-warning}

### Tips you should consider
 - Let the others know the progress through [Migration progress](/migration-progress) page
 - Check spelling whenever possible
 - NEVER REMOVE CREDITS OF ARTICLES. If no credits has been specified in bananahackers.net then add Ivan Alex HC.
 - Convert links to articles so that they point to our wiki articles not site's
 - Convert Google links to Direct links. You can find many sites which do this for you like [this site](https://urlclean.com/). You can alternatively install a Firefox add-on like "Don't track me Google" to have links already converted from the beginning.
