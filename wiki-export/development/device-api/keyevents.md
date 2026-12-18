---
title: Keyboard Events
description: "When ANY key is pressed and then, when ANY key is released"
published: true
date: "2020-11-01T17:10:28.028Z"
dateCreated: "2020-11-01T14:56:13.462Z"
authors:
  - jm
  - Farooq Karimi Zadeh
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 46
  path: development/device-api/keyevents
  hash: "6e56b27229abd6e34980fad11e45f42d074a4f98"
---

Reacting to user pressing keys.

## Repeating Key

At least on 8110, the only keys that appear repeated in events are the arrow keys (D-Pad). These will have the `event.repeat` set accordently.

Other keys can be emulated.

### Example code

Here is a way of doing it.

```js
const KEYDELAY = 1000;  /* ms to start repeating */
const KEYINTERVAL = 40; /* ms between repetitions */
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

const keystate = {};

document.addEventListener('keydown', function(event) {
  if (KEYS.indexOf(event.key) !== -1 && !(event.key in keystate)) {
    keystate[event.key] = {
      ts: Date.now(),
      delay: setTimeout(function() {
        keystate[event.key].interval = setInterval(function() {
          // key is being holding, repeating
        }, KEYINTERVAL);
      }, KEYDELAY),
      interval: null,
    };
  }
});

document.addEventListener('keyup', function(event) {
  if (KEYS.indexOf(event.key) !== -1 && event.key in keystate) {
    if (keystate[event.key].delay) {
      clearTimeout(keystate[event.key].delay);
    }
    if (keystate[event.key].interval) {
      clearInterval(keystate[event.key].interval);
    }
    const keyts = keystate[event.key].ts;
    delete keystate[event.key];
    if (Date.now() >= keyts + KEYDELAY) {
      // key was looong-pressed
      return;
    }
  }

  // key was normal pressed
});
```

## Holding Key

To know if the user is loooong-pressing a key, you could set a timeout on `keydown` and cancel it on `keyup`: so if the user press it longer that the timeout, it will be executed, if not cancelled.

### Example code
This piece of code shows a "Mooo" alert whenever user holds <kbd>Call</kbd> key for more than 1 second:

```javascript
var T = null;
document.onkeydown = event => {
  if (event.key === "Call") {
    T = setTimeout(() => {
      alert("Mooo");
    }, 1000);
  }
}

document.onkeyup = event => {
 if (event.key === "Call" && T) { 
   clearTimeout(T);
 }
}
```

## Repeating an action as long as user holds a key
Imagine you need to do something rapidly with an interval in between as long as user holds some key. You should write a code similar to the "Holding key" section: Start an interval when `keydown` and clear it on `keyup`

### Example code
This code writes an increasing number every 100 miliseconds as long as user holds <kbd>Call</kbd> key:

```javascript
var j = 0;
var I = null;

document.onkeydown = event => {
  if (event.key === "Call") {
    I = setInterval(() => {
      document.write(i++);
    }, 100);
  }
}

document.onkeyup = event => {
  if (event.key === "Call" && I) {
    clearInterval(I); 
  }
}
```

## External links

 - [`keydown`](https://developer.mozilla.org/en-US/docs/Web/API/Document/keydown_event) and [`keyup`](https://developer.mozilla.org/en-US/docs/Web/API/Document/keyup_event) events.
 - [Buttons](http://ukaiosdev.wikidot.com/buttons) and [Button Behaviour](http://ukaiosdev.wikidot.com/device#toc0) in KaiOS Development Wiki.
 - [D-Pad navigation](https://developer.kaiostech.com/core-developer-topics/dpad-navigation) and [SoftKeys](https://developer.kaiostech.com/core-developer-topics/softkeys) topics on KaiOs Tech.
