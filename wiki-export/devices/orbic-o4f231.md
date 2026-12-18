---
title: Orbic JOURNEY Pro 4G (orbic-o4f231)
published: true
date: "2024-11-09T03:48:17.558Z"
dateCreated: "2024-07-23T07:06:24.820Z"
authors:
  - "Bùi Minh Đức"
tags: []
editor: markdown
contentType: markdown
locale: en
wikijs:
  id: 140
  path: devices/orbic-o4f231
  hash: d217a4ce099185f5a741a3ab48841582c50f5b2d
---

> kazan on r/KaiOS Discord server contributed to this documentation.
{.is-info}

<details><summary dir="rtl">View device specification table</summary>
  <table><thead><tr><th colspan="2">Orbic JOURNEY Pro 4G</th></tr></thead>
    <tbody><tr><td>Announced</td><td>1st March 2024 @ MWC 2024</td></tr>
      <tr><td>Released</td><td>26th July 2024</td></tr>
      <tr><td>Model</td><td>O4F131, O4F231</td></tr>
      <tr><td>Colors</td><td>White, Black</td></tr>
      <tr><td>Price</td><td>¥19,800 (JP)</td></tr>
      <tr><td align="center" colspan="2"><strong>Specifications</strong></td></tr>
      <tr><td>SoC</td><td>Qualcomm QM215 Snapdragon 215 (4 &times; 1.3GHz Cortex-A53)</td></tr>
      <tr><td>RAM</td><td>1GB LPDDR3</td></tr>
      <tr><td>GPU</td><td>Adreno 308</td></tr>
      <tr><td>Storage</td><td>8GB (+ up to 128GB microSD card)</td></tr>
      <tr><td>Network</td>
        <td>2G GSM, 3G UMTS, 4G LTE Cat4 150/50Mbps
        	<ul>
          	<li>JP: band 1, 3, 5, 7, 8, 18, 19, 20, 26, 28, 38, 40, 41</li>
        	</ul>
        	VoLTE &amp; VoWiFi with HD Voice support<br>
        	Single SIM (Nano-SIM)
        </td>
      </tr>
      <tr><td>Screen</td>
        <td>
          Main: 240 &times; 320 @ 125 PPI, 3.2in QVGA TFT LCD 1M colors<br>
          External: 128 &times; 160 @ 115 PPI, 1.77in TFT LCD
        </td>
      </tr>
      <tr><td>Bluetooth</td><td>4.2</td></tr>
      <tr><td>Wi-Fi</td><td>802.11b/g/n, 2.4GHz</td></tr>
      <tr><td>Peripherals</td><td><ul>
        <li>GPS &amp; GLONASS</li>
        <li>Dual microphones with noise cancellation</li></ul></td></tr>
      <tr><td>Camera</td><td>Rear: 5MP with fixed focus (f/2.2), LED flash</td></tr>
      <tr><td>Dimensions<br>(HWD)</td>
        <td>
          Open: TBD<br>
          Closed: 115.3 &times; 60.9 &times; 19.8 (mm)
        </td>
      </tr>
      <tr><td>Weight</td><td>148g (5.22oz)</td></tr>
      <tr><td>Ports</td>
        <td>
        	<ul>
        		<li>USB Type-C 2.0 for charging &amp; data transferring</li>
        		<li>3.5mm headphone jack</li>
        	</ul>
      	</td>
      </tr>
      <tr><td>Specials</td><td>Mobile Device Management</td></tr>
      <tr><td>Battery</td><td>Removable Li-Ion 1850mAh, 5W wired charging (up to 3d 18h of LTE standby advertised)</td></tr>
      <tr><td align=center colspan=2><strong>KaiOS info</strong></td></tr>
      <tr><td>Version</td><td>KaiOS 3.1</td></tr>
      <tr><td>WA VoIP</td><td>N/A</td></tr>
      <tr><td>Build no.</td><td>TBD</td></tr>
    </tbody>
  </table>
</details>

<!-- ![](/1_o.png)

*Photos provided by Impress Mobile Watch (Japan).* -->

Orbic, a New York-based device manufacturer, is well known within the feature phone community for its AOSP flip phone Journey V. It also releases wearables and mobile devices for businesses, and has subsidiaries around the world, notably in Australia and Japan. 

At MWC 2024 Orbic Japan showcased a range of upcoming products; one of which was the Orbic Journey Pro 4G. Drawing design inspiration from the TCL Flip Pro, the phone is described as "a device aimed at people who mainly make calls and value voice communication" (Hitomi Shimada, business development manager at Orbic Japan).

Orbic said it has tailored this phone for the Japanese market with full language and keyboard support.

Previously, all KaiOS 3 phones had only been sold in the United States. If Orbic eventually released the JOURNEY Pro, it would mark the milestone as the first KaiOS 3 phone to be released outside the US.

On 7/19, Orbic Japan announced on their Instagram account that the phone will be available for purchase from 7/26 for 19,800 yen (approximately 126 USD).

*Fun fact: the phone has been speculated for a while now; it was certified by the Phoenix Testlab in Germany (cert no. 204-B00907) and the Wi-Fi Alliance on 11-12th December 2023, and approved by Japan's MIC on 4th January 2024.*

## Special boot modes
- **Recovery mode**: With the phone powered off, press and hold the Power/End call key on the keypad and Volume up button on the side.
- **Fastboot mode**: With the phone powered off, press and hold the Power/End call key on the keypad and Volume down button on the side until the bootloader menu appears.
- **EDL mode**: With the phone powered off, press and hold the Power/End call key on the keypad and both the volume buttons on the side (or plug the charging cable in while holding both the volume buttons).

Unlike the Nokia 2780 Flip, Orbic does not use the `fastboot oem sudo` command on the JOURNEY Pro. However, Fastboot interface is unlocked, so you can flash anything in this mode as you wish.

Currently there are no EDL programmer available for this phone. (if you found one, be sure to hit us up on the r/KaiOS Discord server!)

## See also
- [Discussion on 5ch forum](https://itest.5ch.net/lavender/test/read.cgi/keitai/1709493858/) (Japanese)
- [Orbic releases feature phone and opens local production base in Japan](https://k-tai.watch.impress.co.jp/docs/event/mwc2024/1572811.html) (Japanese), part of Impress Mobile Watch's MWC 2024 coverage
- [US Orbic to release KaiOS-equipped feature phone in Japan, O4F231 passes technical compliance](http://blogofmobile.com/article/165227) (Japanese)
