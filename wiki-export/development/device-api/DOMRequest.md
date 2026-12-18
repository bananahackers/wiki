---
title: DOMRequest
published: true
date: "2024-06-07T21:40:38.008Z"
dateCreated: "2024-06-07T19:21:34.812Z"
authors:
  - cyan2048
tags:
  - api
  - domrequest
  - typescript
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 135
  path: development/device-api/DOMRequest
  hash: e3154302fae0b44ae744d9c7892320e888ecf0d3
---

A `DOMRequest` object represents an ongoing operation. It provides callbacks that are called when the operation completes, as well as a reference to the operation's result. A DOM method that initiates an ongoing operation may return a `DOMRequest` object that you can use to monitor the progress of that operation.

## Typescript
```TS
interface DOMRequest<T> extends EventTarget {
	readonly error?: Error;
	readonly result: T;
	onsuccess: (e: Event & { target: DOMRequest<T> }) => void;
	onerror: (e: Event & { target: DOMRequest<T> }) => void;
	readonly then: Promise<T>["then"];
	readonly readyState: "done" | "pending";
}
```

## Properties

`DOMRequest.readyState`
- A string indicating whether or not the operation is finished running. Its value is either "done" or "pending".

`DOMRequest.result`
- The operation's result.

`DOMRequest.error`
- Error information, if any. 

### Event Handlers
`DOMRequest.onsuccess`
- A handler for the `success` event; it is triggered when the operation represented by the DOMRequest is completed.

`DOMRequest.onerror`
- A handler for the `error` event; it is triggered when an error occurs while processing the operation.

## Methods
`DOMRequest.then()`
- Equivalent to [`Promise.then`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then) where the result/error is the argument to the callbacks

## Examples

An example of using the `onsuccess`, `onerror`, `result`, and `error` properties of a DOMRequest object.

```JS
var pending = navigator.mozApps.install(manifestUrl);

pending.onsuccess = function () {
  // Save the App object that is returned
  var appRecord = this.result;
  alert('Installation successful!');
};
pending.onerror = function () {
  // Display the name of the error
  alert('Install failed, error: ' + this.error.name);
};
```

An example using the Promise-based API.
```JS
const pending = navigator.mozApps.install(manifestUrl);

pending.then((result) => {
	// Save the App object that is returned
  const appRecord = result;
  alert('Installation successful!');
}, (error) => {
  // Display the name of the error
  alert('Install failed, error: ' + error.name);
})
```

