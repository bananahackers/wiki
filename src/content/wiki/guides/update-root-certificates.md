---
title: Update the root certificates
description: Trust today's certificate authorities and distrust the outdated ones, so HTTPS sites load again
published: true
date: "2026-12-31T00:00:00.000Z"
dateCreated: "2026-12-31T00:00:00.000Z"
authors:
  - Simon Laux
tags:
  - certificates
  - root
---

KaiOS 2.5 ships with the root certificate list of its browser engine, Gecko 48, which is from 2016. Many sites today are signed by certificate authorities (CAs) that are missing from that list, so they fail with `SEC_ERROR_UNKNOWN_ISSUER`. The old list also still trusts CAs that browsers have since dropped, some of them for serious incidents (WoSign, StartCom, CNNIC, TÜRKTRUST, the old Symantec roots and others).

This guide updates the phone to the current [Mozilla root list](https://wiki.mozilla.org/CA/Included_Certificates): it trusts the roots Mozilla trusts for websites today and explicitly distrusts every built-in root that Mozilla no longer trusts. Only the browser profile's certificate database is changed; the `/system` partition stays untouched, and undoing it means copying two files back.

> You need a debug-enabled phone with a **root ADB shell** (`adb shell id` shows `uid=0(root)`), for example through [temporary root](/root/temporary-root). The steps below assume `adb shell` gives you root directly.
{.is-warning}

> Tested on a Nokia 2720 Flip (KaiOS 2.5, firmware 21.00.17.01, NSS 3.25). Other KaiOS 2.5 phones should work the same way, but check the NSS version and profile path in the first steps.
{.is-info}

## What you need

On your computer:

- `adb`
- `certutil` from the NSS tools, version 3.x (Debian/Ubuntu: `libnss3-tools`, Fedora: `nss-tools`, macOS: `brew install nss`)
- Python 3 and `curl`
- a Linux or macOS terminal (on Windows, use WSL)
- an empty folder to work in, with the two helper scripts saved in it. Run all commands below from that folder: [build_trust.py](/guides/update-root-certificates/build_trust.py) and [apply_plan.sh](/guides/update-root-certificates/apply_plan.sh)

## 1. Check the clock

A wrong date breaks HTTPS just as badly as missing roots: with a date in the past, every current certificate looks "not yet valid". Compare the phone's clock with your computer's:

```shell
adb shell date
date
```

If it is wrong, turn on automatic date and time in the phone's settings, or set it in UTC from your computer:

```shell
adb shell "date -u $(date -u +%m%d%H%M%Y.%S)"
```

## 2. Find the profile and the NSS version

The certificate database lives in the browser profile under `/data/b2g/mozilla/`. Its folder name is different on every phone:

```shell
adb shell cat /data/b2g/mozilla/profiles.ini
```

The `Path=` line names the folder, for example `wgd9fis7.default`. The commands below use `$P` for the full path, so set it in your computer's terminal:

```shell
P=/data/b2g/mozilla/wgd9fis7.default
adb shell ls -l $P/cert9.db $P/key4.db
```

Both files must exist. If you find `cert8.db` and `key3.db` instead, the profile uses the older database format and this guide does not apply as written.

Then find the NSS version, which tells you which root list the phone has built in:

```shell
adb pull /system/b2g/libnss3.so
grep -ao 'NSS 3\.[0-9.]*' libnss3.so | head -1
```

This prints something like `NSS 3.25`. You can delete `libnss3.so` afterwards.

## 3. Download the root lists

Download two copies of Mozilla's `certdata.txt`: today's, and the one of the phone's NSS version (here 3.25, so the tag is `NSS_3_25_RTM`):

```shell
curl -fL -o certdata-new.txt https://hg.mozilla.org/projects/nss/raw-file/default/lib/ckfw/builtins/certdata.txt
curl -fL -o certdata-old.txt https://hg.mozilla.org/projects/nss/raw-file/NSS_3_25_RTM/lib/ckfw/builtins/certdata.txt
```

## 4. Build the trust plan

```shell
python3 build_trust.py certdata-new.txt certdata-old.txt plan
```

If it stops with "no certificates parsed", a download failed: run step 3 again. Otherwise it writes one PEM file per root into `plan/pem/` and the list of changes into `plan/plan.tsv`, and prints a summary such as:

```text
Counter({'dropped-no-longer-trusted': 136, 'current-web-root': 108, 'dropped-distrust-after': 4})
```

- `current-web-root`: trusted for websites by Mozilla today, so it is trusted on the phone.
- `dropped-no-longer-trusted`: trusted by the phone's built-in list but no longer trusted for websites by Mozilla, so it is distrusted for websites.
- `dropped-distrust-after`: Mozilla only trusts these for certificates issued before a cutoff date. The phone's old NSS cannot check that date and would trust them fully, so they are distrusted too.

Roots that Mozilla still trusts for email keep their email trust; every other root is distrusted for email too.

## 5. Back up the profile

Stop the phone's user interface, so that it does not write to the database while you work. The screen goes black until step 8:

```shell
adb shell stop b2g
```

Then make two backups, one on the phone and one on your computer. The phone backup is only made if none exists yet, so a later run never replaces the original:

```shell
adb shell "[ -d /data/local/tmp/cert-backup ] || { mkdir /data/local/tmp/cert-backup && cp $P/cert9.db $P/key4.db /data/local/tmp/cert-backup/; }"
mkdir backup
adb pull $P/cert9.db backup/
adb pull $P/key4.db backup/
```

## 6. Apply the plan to a copy

Work on a copy of the backup, never on the backup itself:

```shell
cp -r backup work
bash apply_plan.sh plan/plan.tsv work
```

It should end with `applied=248 failed=0`, where 248 is the sum of the numbers from step 4. If an entry fails, the error from `certutil` is printed above its `FAIL` line. Nothing on the phone has changed yet: fix the problem and run this step again with a fresh copy (`rm -rf work` first), or bring the interface back with `adb shell start b2g`.

Check a few entries:

```shell
certutil -L -d sql:work | grep -E "^(ISRG Root X1|GTS Root R1|DST Root CA X3|WoSign) "
```

Current roots such as `ISRG Root X1` and `GTS Root R1` show `C,p,p` (or `C,C,p` if Mozilla also trusts them for email). Distrusted ones such as `DST Root CA X3`, `WoSign` and `WoSign China` show `p,p,p`. Some names, like `GTS Root R1`, appear twice: the extra entry is a cross-signed copy cached by the browser, and its empty trust is fine.

> Copy **both** `cert9.db` and `key4.db` to the phone in the next step. NSS keeps the trust settings in `cert9.db`, but stores a signature for each of them in `key4.db`. If you only copy `cert9.db`, the phone ignores every trust setting whose signature it cannot find, and sites such as Google still fail with `SEC_ERROR_UNKNOWN_ISSUER`.
{.is-warning}

## 7. Copy the files to the phone

Push the files to a temporary folder first, then copy them over the originals with `cat`. Writing into the existing files keeps their owner, permissions and SELinux label:

```shell
adb push work/cert9.db /data/local/tmp/cert9.db.new
adb push work/key4.db /data/local/tmp/key4.db.new
adb shell "cat /data/local/tmp/cert9.db.new > $P/cert9.db && cat /data/local/tmp/key4.db.new > $P/key4.db && sync && rm /data/local/tmp/*.db.new"
```

## 8. Restart and test

```shell
adb shell start b2g
```

Once the phone is back, open a few sites in the browser, for example google.com, wikipedia.org and letsencrypt.org.

## Undo

You need the root ADB shell again (after a reboot, redo [temporary root](/root/temporary-root)) and `P` set as in step 2. Then stop the interface, copy the backup back and start it again:

```shell
adb shell "stop b2g; cat /data/local/tmp/cert-backup/cert9.db > $P/cert9.db && cat /data/local/tmp/cert-backup/key4.db > $P/key4.db && sync; start b2g"
```

## Why it works this way

- **The built-in list stays in place.** It is compiled into `/system/b2g/libnssckbi.so`. Replacing that library would need a build for the phone's ARM system and a writable `/system`. Instead, entries in the profile's database override the built-in trust: a trusted entry adds a root, and an entry marked `p` (prohibited) distrusts a built-in one.
- **An empty trust setting is not a distrust.** `certutil -t ",,"` writes no trust at all, so the phone falls back to its built-in trust. That is why `apply_plan.sh` turns every empty slot into `p`.
- **Repeat it from time to time.** Mozilla adds and removes roots every few months. See below.

## Run it again later

To bring the phone up to date with a newer Mozilla list, follow the guide again in a **new, empty folder** on your computer. Keep the old folder: in step 4, also pass the `certdata-new.txt` of every earlier run, after `certdata-old.txt`, so that roots an earlier run trusted are distrusted if Mozilla has dropped them since:

```shell
python3 build_trust.py certdata-new.txt certdata-old.txt ../first-run/certdata-new.txt plan
```

The numbers in the summary change with the list, so check `applied=` in step 6 against the new sum. The backup on the phone from the first run is kept, so Undo still goes back to the original state.
