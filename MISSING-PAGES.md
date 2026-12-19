# Missing pages (to port)

Pages the wiki links to, or used to have, that don't exist yet. The job is **porting**, not
writing: copy the original text from the archived source, convert it to Markdown, then restore
the links listed here. Write no new content.

Old Google Sites pages are archived at
`https://web.archive.org/web/2021/https://sites.google.com/view/bananahackers/<path>`.

## 1. Links turned into plain text (restore the link once the page exists)

These targets were already 404 on Wiki.js. During the migration the link text was kept and
the link removed.

| Original link label | Old target | On page | Archived source |
|---|---|---|---|
| API update, allow your obsolete firmware to use newer applications | `/customizations/api-update` | `customizations` | Google Sites `customizations/api-update` |
| see the extreme guide on updating the APIs (API update) | `/customizations/api-update` | `customizations` | (same) |
| Install firmware v17 (KaiOS 2.5.1) or GerdaOS (v13) on the Indian Nokia 8110 4G or "De-Jionize 8110"! | `/customizations/de-jioize-8110` | `customizations` | Google Sites `customizations/de-jioize-8110` |
| Install v17(KaiOS 2.5.1 on Indian Nokia 8110 4G) | `/customizations/de-jioize-8110` | `devices/nokia/nokia-argon` | (same) |
| WhatsApp can run on old firmware, see how to patch stock versions | `/customizations/whatsapps-can-work-on-old-firmwares` | `customizations` | Google Sites `customizations/whatsapps-can-work-on-old-firmwares` (see also `development/whatsapp-patch`) |
| Add dictionary to text prediction | `/customizations/dictionary` | `customizations` | Google Sites `customizations/dictionary` |
| Update Firmware Manually on every variant of the same model | `/customizations/firmware-update` | `customizations` | Google Sites `customizations/firmware-update` |
| Fastboot mode | `/guides/boot/fastboot` | `guides/boot` | Google Sites `development/fastboot`; also the Fastboot section of `devices/nokia/nokia-sparkler` |
| small JavaScript page | `/kaios-homescreen-generator.html` | `guides/homescreen-carousel` | Lost: was `https://tangela.rocks/files/kaios/homescreen-generator.html` (domain gone, not archived). Ask the author (Tania) for a copy. |

## 2. Hub page deleted on Wiki.js

| Page | Linked from | Archived source |
|---|---|---|
| `/install-omnisd` (list of jailbreak methods) | Links now point to `/guides/omnisd` | Wiki.js `https://wiki.bananahackers.net/en/install-omnisd` (Wayback 2021–2023-03), Google Sites `install-omnisd` |

## 3. Empty or placeholder pages in the repo

| Page | State | Archived source |
|---|---|---|
| `install-omnisd/enable-adb-devtools` | empty body | Wiki.js export was already empty |
| `install-omnisd/temporary-root` | empty body | see `root/temporary-root` |
| `devices/cat-b35` | "TBD" | none |
| `root/custom-firmware` | only a stray frontmatter block | none |
| `sideloading/recovery-inject` | only "Formerly *OmniSD manual install*." | Google Sites `install-omnisd/omnisd-manual-install` |

## 4. Old Google Sites pages never ported

_Sorted by a Sonnet pass and checked by Opus, from page slugs, titles and some archived copies. Entries marked "unsure" need a human look._

### Not ported (30)

| Old Google Sites path | What it covers | |
|---|---|---|
| `backup/dump-all` | dumpall.zip-from-recovery guide by speeduploop; backup/dump-all-partitions only holds a bare bash snippet |  |
| `backup/dump-all-recovery` | dump all partitions from custom recovery (dumpall, dumpall-spreadtrum, dump_system zips); only its dump_all() snippet survives in backup/dump-all-partitions |  |
| `backup/manual-updates` | manually upgrade 8110 4G by flashing 7 partitions from recovery |  |
| `backup/repair-v12` | 12repair_signed.zip to restore clean v12 on 8110; not in repair-everything |  |
| `customizations/api-update` | API update for app compatibility on old firmware (extreme); listed unlinked in customizations |  |
| `customizations/custom-roms` | system custom ROMs hub (edit build from PC, install, 8110/Jio collection); create-custom-rom is the /data method | unsure |
| `customizations/de-jioize-8110` | remove Jio, install v17 or GerdaOS on Indian 8110 by SayantanRC |  |
| `customizations/dictionary` | add dictionaries for text prediction by Mus Tofa |  |
| `customizations/editreplaceremove` | edit/replace/remove stock apps on /system (extreme); removing-preinstalled-apps only covers the /data method |  |
| `customizations/editreplaceremove-apps` | older version of editreplaceremove (/system app replace/remove) |  |
| `customizations/edit-your-own-build-from-pc` | loop-mount system.img on PC to customize a ROM |  |
| `customizations/firmware-update` | manual firmware update across regional variants by Mus Tofa |  |
| `customizations/gerdaos-system-roms` | GerdaOS install guide (Gerda Recovery + system) for Indian 8110 |  |
| `customizations/whatsapps-can-work-on-old-firmwares` | WhatsApp on KaiOS 2.5 and older; listed unlinked in customizations |  |
| `custom-kaios-roms` | 8110 system ROM collection (v12 Plus, v12+ Color, GerdaOS); root/custom-firmware is an empty stub |  |
| `development/make-kaios-install` | jkelol111's make-kaios-install (XPCShell/XULRunner sideload); only linked by name |  |
| `development/whatsapp-patch` | Luxferre's WhatsApp patching guide for GerdaOS/v13 |  |
| `devices/energizer-e241s-co` | short Energizer E241S page; only a row in the devices table | unsure |
| `devices/jio-phone/full-root` | JioPhone root hub |  |
| `devices/jio-phone/full-root/adb-root-and-updates` | JioPhone adb-root + update.zip flashing by saveNgo |  |
| `devices/jio-phone/full-root/alternative-method` | JioPhone root via Miracle Box by Jashan Grover |  |
| `devices/jio-phone/full-root/recovery-and-boot` | JioPhone adb-root via patched boot/recovery by saveNgo |  |
| `devices/jio-phone/safe-jailbreak` | JioPhone OmniSD jailbreak (mostly an external bhawnacorp guide) | unsure |
| `devices/mtn-smart-s-3g` | short MTN Smart S 3G page; only a row in the devices table | unsure |
| `devices/positivo-p70s` | Positivo P70S device page; no archived copy found; only a devices table row | unsure |
| `hotspot-4-jio-phone` | JioPhone hotspot; no archived copy at this path | unsure |
| `install-omnisd/alternative-jailbreak` | OmniJB install via make-kaios-install on Mac/Linux |  |
| `root/flash-root` | speeduploop telnet/bootstrap root zips flashed from recovery |  |
| `root/permanent-root` | speeduploop telnet-backdoor permanent root zips, not the boot-patch guide |  |
| `root/recovery-on-v13` | replace recovery on 8110 v13 before rooting (v12 vs v13 keys) | unsure |

### Already ported under another path (41, for reference)

| Old Google Sites path | Wiki page | |
|---|---|---|
| `backup/dumps` | `devices/nokia/nokia-argon` | unsure |
| `backup/dumps-for-nokia-8110` | `devices/nokia/nokia-argon` |  |
| `backup/repair-all` | `backup/repair-everything` | unsure |
| `backup/restore-partitions` | `backup/repair-everything` |  |
| `backup/restore-the-system` | `backup/backup-to-restore-system-partition` |  |
| `credits-and-targets` | `credits` |  |
| `credits-to` | `credits` |  |
| `customizations/customize-shortcuts` | `customizations/customize-shortucts` |  |
| `customizations/fix-the-keypad-speed` | `customizations/fix-keypad-speed` |  |
| `customizations/hidden-page-homescreens-carousel` | `guides/homescreen-carousel` | unsure |
| `customizations/screenshots-and-multitasking` | `customizations/screenshots-on-8110` |  |
| `customizations/tweaks-and-tricks` | `customizations/sim-internet-tweaks` |  |
| `customizations/uninstalling-pre-installed-apps` | `guides/removing-preinstalled-apps` |  |
| `customizations/your-custom-rom` | `customizations/create-custom-rom` |  |
| `development/adb` | `development/adb-and-fastboot` |  |
| `development/android-env-setup` | `development/developing-for-kaios-wirelessly` |  |
| `development/edl-cable` | `guides/boot/edl/cable` |  |
| `development/fastboot` | `development/adb-and-fastboot` |  |
| `development/secret-codes` | `devices/locked-devices` | unsure |
| `development/wallace-project` | `root/temporary-root` |  |
| `development/your-app` | `development/your-first-app` |  |
| `devices/adb-no-debugging` | `devices/locked-devices` |  |
| `devices/adb-shell-no-debug` | `devices/locked-devices` | unsure |
| `devices/alcatel-4044-series` | `devices/tcl/alcatel-4044` |  |
| `devices/alcatel-4052rcwz` | `devices/tcl/alcatel-4052` |  |
| `devices/alcatel-cingular-flip-2` | `devices/tcl/alcatel-4044` | unsure |
| `devices/alcatel-go-flipmyflip` | `devices/tcl/alcatel-4044` | unsure |
| `devices/alcatel-ot-4044` | `devices/tcl/alcatel-4044` |  |
| `devices/blocked-devices` | `devices/locked-devices` |  |
| `devices/jio-phone-jio-phone-2` | `devices/jio-phone` |  |
| `devices/nokia-8000-4g-nokia-6300-4g-2020` | `devices/permanent-root-by-patching-the-boot-partition` | unsure |
| `devices/nokia-8110-4g` | `devices/nokia/nokia-argon` |  |
| `devices/nokia-phones-by-hmd` | `devices/nokia` |  |
| `install-omnisd` | `guides/omnisd` |  |
| `install-omnisd/omnisd/firefox-52-9-esr` | `development/webide` | unsure |
| `install-omnisd/omnisd-manual-install` | `install-omnisd/manual-data-patch` |  |
| `install-omnisd/universal-method` | `install-omnisd/manual-jailbreak` | unsure |
| `root/recovery-mode` | `guides/boot/recovery` |  |
| `tweaks-and-tricks` | `customizations/sim-internet-tweaks` | unsure |
| `w2d-kaios-jailbreak` | `w2d` |  |
| `your-app` | `development/your-first-app` |  |

### Not needed

Site pages (about, contact, news, store and so on): `about-bananahackers`, `about-us`, `about-us/the-site`, `b-hackers-store`, `categories/social`, `contact-us`, `news`, `open-letters`, `our-history`, `subdomains`.

Duplicate or broken URLs: `development/wallace-project%23h.p_jweqknubqc0s`, `home%0a`, `https://www.sites.google.com/view/bananahackers/development/adb`, `page`, `page_1`, `page_2`.
