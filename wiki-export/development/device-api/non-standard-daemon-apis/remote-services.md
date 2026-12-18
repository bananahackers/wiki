---
title: Remote services
published: true
date: "2021-05-10T17:34:19.314Z"
dateCreated: "2021-05-10T17:34:14.534Z"
authors:
  - Affe Null
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 83
  path: development/device-api/non-standard-daemon-apis/remote-services
  hash: "4f42bbb9e9d389837c12fdc79dd4774668caf5dc"
---

Remote services are plug-ins that can be installed dynamically without re-building the [api-daemon](/development/device-api/non-standard-daemon-apis#about-the-api-daemon).

They are installed into a `remote/<service-name>` subdirectory of the API daemon's directory. On KaiOS 2.5, the API daemon is located in `/data/local/service/api-daemon`.

## Format
Remote services can have the following files:
```
/data/local/service/api-daemon/remote/<name>/daemon
/data/local/service/api-daemon/remote/<name>/valid_build_props.txt
/data/local/service/api-daemon/remote/<name>/<shared_library>.so
```

### `daemon`
This is the child daemon that gets executed when the service is loaded. It contains the same functionality that a rust library would contain, but in a separate program.

The daemon gets executed with LD_LIBRARY_PATH set to the service's directory and IPC_FD set to a socket file descriptor used for IPC.

### `valid_build_props.txt`
This file contains a whitelist for values of `ro.build.cver`. Each line is one value. If this file does not exist, all properties are accepted. If this file does exist, SELinux enforcing mode must be set.

### `<shared_library>.so`
These libraries can be loaded by the daemon. They don't have to exist, and there are no naming rules.
