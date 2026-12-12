<p align="center"><img src="agent/PhoneBox.Agent/phonebox.ico" width="72" alt="SpareDeck icon"></p>

<h1 align="center">SpareDeck</h1>

<p align="center">
  <b>English</b> ·
  <a href="docs/README.tr.md">Türkçe</a> ·
  <a href="docs/README.de.md">Deutsch</a> ·
  <a href="docs/README.fr.md">Français</a> ·
  <a href="docs/README.es.md">Español</a> ·
  <a href="docs/README.it.md">Italiano</a> ·
  <a href="docs/README.pt.md">Português</a> ·
  <a href="docs/README.pt-BR.md">Português (Brasil)</a> ·
  <a href="docs/README.ro.md">Română</a> ·
  <a href="docs/README.nl.md">Nederlands</a> ·
  <a href="docs/README.pl.md">Polski</a> ·
  <a href="docs/README.ru.md">Русский</a> ·
  <a href="docs/README.el.md">Ελληνικά</a> ·
  <a href="docs/README.vi.md">Tiếng Việt</a> ·
  <a href="docs/README.zh.md">中文 (简体)</a> ·
  <a href="docs/README.ja.md">日本語</a> ·
  <a href="docs/README.ko.md">한국어</a> ·
  <a href="docs/README.id.md">Bahasa Indonesia</a> ·
  <a href="docs/README.th.md">ไทย</a> ·
  <a href="docs/README.uk.md">Українська</a> ·
  <a href="docs/README.hi.md">हिन्दी</a> ·
  <a href="docs/README.cs.md">Čeština</a> ·
  <a href="docs/README.ar.md">العربية</a> ·
  <a href="docs/README.zh-Hant.md">中文（繁體）</a>
</p>

<p align="center"><b>Turn an old Android phone into a desk panel for your computer.</b><br>
PC stats, AI coding sessions, music, touch controls and a browser tab as a second screen, over USB or Wi-Fi.<br>
Windows, Linux and macOS. No root, SpareDeck account or cloud service required.</p>

<p align="center"><sub>Built on <a href="https://github.com/ersinkoc/phonebox">PhoneBox</a> by Ersin KOÇ (MIT): a fork with a reworked look and feel.</sub></p>

<p align="center">
  <a href="https://yucesoymert.github.io/sparedeck/"><b>Try the live demo</b></a> ·
  <a href="https://github.com/yucesoymert/sparedeck/releases/latest"><b>Download</b></a> ·
  <a href="#quick-start"><b>Quick start</b></a>
</p>

<p align="center">
  <a href="https://github.com/yucesoymert/sparedeck/actions/workflows/build.yml"><img src="https://github.com/yucesoymert/sparedeck/actions/workflows/build.yml/badge.svg" alt="Build status"></a>
  <a href="https://github.com/yucesoymert/sparedeck/releases/latest"><img src="https://img.shields.io/github/v/release/yucesoymert/sparedeck?label=release" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux%20%C2%B7%20macOS-.NET%2010-512bd4" alt="Windows, Linux, macOS; .NET 10">
  <img src="https://img.shields.io/badge/Android-5%2B-3ddc84" alt="Android 5+">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
</p>

<p align="center"><img src="docs/hero-0.6.png" width="900" alt="SpareDeck on three phones showing automation, home and planner pages"><br>
<sub>Example layouts with demo data.</sub></p>

SpareDeck pairs a full-screen **Android app** with a small **desktop agent**. Build your panel in a browser-based
visual editor: **149 widgets**, **30 templates**, multiple pages and a live preview. Connect several phones with
their own layouts, or switch one phone between paired computers.

## What's different from PhoneBox

SpareDeck is built on [PhoneBox](https://github.com/ersinkoc/phonebox) by Ersin KOÇ. The agent, the widgets, the
integrations and the layout editor are PhoneBox's work, and the credit for them is his. SpareDeck is a UI/UX-focused
version of it: it keeps everything PhoneBox does and changes how the phone looks and feels on the desk:

### Deck pages

The Deck is a page of keys on a plain black screen: an app shows its own logo, nothing around it, and system keys (volume, mute, screen off, lock) are black tiles with white icons.

- A key opens an app, a link, a folder or a file, types a key combination or text, controls media, runs a macro or a command.
- Make as many Deck pages as you like, each with its own grid (3×2, 4×2, 4×3, 5×3, 6×3 or 6×4); swipe up or down on the keys to go from one to the next.
- A key can show a picture or a GIF of your own (up to 4 MB) instead of its icon.

<p align="center"><img src="docs/screenshots/sparedeck/deck.png" width="780" alt="The Deck page: app logos and black system keys"></p>

### Car screen

The Now playing widget has a second style, **Car screen**: a music page laid out like a car's display. The music apps' icons are on the left with the time; the song, large buttons, the position bar and the cover are on the right, over the cover's blurred colours. It looks the same in every theme. Give it a page of its own and set **Style** to Car screen.

On a Mac, Spotify and Apple Music both stay on the left (each can be turned off in the widget's settings): tap one to play it and pause the other. The button at the top right opens the playing app's playlists; tap one to see its songs and pick where to start, or play all of it. Apple Music's own lists show by themselves; for Spotify, paste playlist links in the widget's settings, no account connection needed. Any other app that plays shows its icon there too.

<p align="center"><img src="docs/screenshots/sparedeck/car-screen.png" width="780" alt="The Car screen style: Spotify and Apple Music on the left, the song and its cover on the right"></p>

### Tab cast: the phone as a second screen

Put a browser tab on the phone and keep working on the computer: a video, a live stream, a dashboard. The tab can sit in the background or the window can be minimized; Chrome keeps drawing a tab while it is cast, so the picture keeps moving on the phone and the sound keeps playing on the computer.

- One click on the **SpareDeck Tab Cast** extension starts it, another stops it. Works in Chrome, Edge, Brave and Arc.
- Up to 30 frames a second over USB; the extension's badge shows how many reach the phone.
- Press `F` on a YouTube video and only the video fills the phone: Chrome keeps a cast tab's fullscreen inside the tab.
- The night screen waits while a cast is on, and comes back when it ends.
- Frames go only to the agent on your computer, and the agent takes them only from this extension.

Install it from [extras/tabcast](extras/tabcast) (Load unpacked in `chrome://extensions`), then add the **Tab cast** widget to a page of its own.

<p align="center"><img src="docs/screenshots/sparedeck/tabcast.png" width="780" alt="The Tab cast page showing a live stream from a background tab (a drawn demo scene)"></p>

### Dashboard themes

Six themes that dress every card, picked on the phone's own **Settings** screen or for every phone in the desktop settings.

<table>
<tr><td><img src="docs/screenshots/sparedeck/theme-porcelain.png" width="300" alt="Porcelain"><br><sub>Porcelain</sub></td><td><img src="docs/screenshots/sparedeck/theme-crt.png" width="300" alt="Green CRT"><br><sub>Green CRT</sub></td><td><img src="docs/screenshots/sparedeck/theme-crt-amber.png" width="300" alt="Amber CRT"><br><sub>Amber CRT</sub></td></tr>
<tr><td><img src="docs/screenshots/sparedeck/theme-mac.png" width="300" alt="Classic Mac"><br><sub>Classic Mac</sub></td><td><img src="docs/screenshots/sparedeck/theme-mac-dark.png" width="300" alt="Classic Mac dark"><br><sub>Classic Mac dark</sub></td><td><img src="docs/screenshots/sparedeck/theme-mac-purple.png" width="300" alt="Classic Mac purple"><br><sub>Classic Mac purple</sub></td></tr>
</table>

### AI usage at a glance

What matters while an agent works, readable from across the desk: how much of each plan's 5-hour and weekly limits is used, when they reset and whether the current pace runs out before then; every Claude Code, Codex, Grok and Cursor session with what it is doing and which one waits for you; and the computer it all runs on. Shown here in Amber CRT.

<table>
<tr><td><img src="docs/screenshots/sparedeck/ai-amber.png" width="440" alt="AI quotas: Claude and Codex limits with pace"><br><sub>AI quotas: Claude and Codex limits with pace</sub></td><td><img src="docs/screenshots/sparedeck/sessions-amber.png" width="440" alt="Sessions and GitHub reviews"><br><sub>Sessions and GitHub reviews</sub></td></tr>
<tr><td><img src="docs/screenshots/sparedeck/system-amber.png" width="440" alt="CPU, GPU, memory and network"><br><sub>CPU, GPU, memory and network</sub></td><td><img src="docs/screenshots/sparedeck/dashboard-amber.png" width="440" alt="Dashboard: clock, gauges, music and keys"><br><sub>Dashboard: clock, gauges, music and keys</sub></td></tr>
</table>

### Calm screens

The first page is a quiet screen for when you are not looking at numbers: an LED board with the sky, time and weather, a split-flap departures board, a big digital clock, a dot-wave landscape (tap it for blue, flame or purple) and an On air sign that lights while the PC's microphone is in use or OBS is live. Swipe up or down to switch.

<table>
<tr><td><img src="docs/screenshots/sparedeck/calm-board.png" width="440" alt="LED board"><br><sub>LED board</sub></td><td><img src="docs/screenshots/sparedeck/calm-flights.png" width="440" alt="Split-flap board"><br><sub>Split-flap board</sub></td></tr>
<tr><td><img src="docs/screenshots/sparedeck/calm-digital.png" width="440" alt="Digital clock"><br><sub>Digital clock</sub></td><td><img src="docs/screenshots/sparedeck/calm-wave.png" width="440" alt="Dot wave"><br><sub>Dot wave</sub></td></tr>
</table>

### Pixel art

A page of pixel art and GIFs from a folder of your own, on a black screen. Small pictures are enlarged with sharp pixels, a GIF keeps moving, and one picture can be pinned or all shown in turn. The folder is chosen with the system's folder dialog, and pictures that iCloud keeps only online are downloaded when shown.

### Quieter phone

The page dots show only while the page changes, and a page of keys, pixel art or a tab cast is plain black in every theme, without the theme's frame.

### Desktop settings

The settings page on the computer is rebuilt as well: a graphite sidebar, a white workspace, and the Deck drawn inside a phone frame, key for key as the phone shows it. Light and dark follow the system.

- **A tab per Deck page:** rename it, give it an icon, pick its grid, add a page or delete one.
- **Drag a key onto another** to swap them; select a key to test it or delete it right on the key.
- **Right-click a key** to change its icon or colour, upload a picture or a GIF, or go back to the default.
- **Open application** lists the apps installed on the Mac with their icons and fills in the key's name, command and logo in one click.

<table>
<tr><td><img src="docs/screenshots/sparedeck/settings-deck.png" width="440" alt="Settings › Deck, light"><br><sub>Settings › Deck, light</sub></td><td><img src="docs/screenshots/sparedeck/settings-deck-dark.png" width="440" alt="Settings › Deck, dark"><br><sub>Settings › Deck, dark</sub></td></tr>
<tr><td><img src="docs/screenshots/sparedeck/settings-key-menu.png" width="440" alt="Right-click a key: icon, colour, picture"><br><sub>Right-click a key: icon, colour, picture</sub></td><td><img src="docs/screenshots/sparedeck/settings-app-picker.png" width="440" alt="The key editor and the installed apps"><br><sub>The key editor and the installed apps</sub></td></tr>
</table>

## What you can do

| Use it for | What appears on the phone |
|---|---|
| **PC monitoring** | CPU, GPU, RAM, disks, network and ping; charts, GPU details and process controls |
| **AI coding** | Claude, Codex, Grok and Antigravity quotas, reset times and burn-rate forecasts; local Claude Code, Codex, OpenCode and Cursor sessions (native and inside WSL), plus Grok, Antigravity, Pi, Gentle Shell and WorkBuddy sessions; GitHub reviews and CI status; a local LLM router (llama-swap) |
| **Touch controls** | App and URL shortcuts, key combinations and macros; application audio, microphone, media, OBS and system controls through [Control Deck](docs/CONTROL-DECK.md) |
| **Everyday use** | Now Playing, internet radio, clocks, weather, calendars, Slack mentions, prayer times, notes, checklists, pomodoro and timers |
| **Automation** | Webhook values and notifications, MQTT, Home Assistant controls and dashboards, and rules that react to activity on the computer |

Tap an AI session for its model, timing and token details. Opt in to Codex, Claude Code, OpenCode, Cursor, Pi, Gentle
Shell or WorkBuddy permission prompts to answer **Allow**, **Deny** (and **Always allow** for OpenCode) from the phone,
answer Claude Code's and OpenCode's questions, or reply to Claude Code when a turn ends. Optional
[CodexBar integration](docs/GUIDE.md#widgets) adds quota providers and a cost overview.

<p align="center"><a href="docs/tour-0.6.mp4"><img src="docs/tour-0.6.gif" width="780" alt="SpareDeck tour showing notifications, a Claude Code permission prompt and automatic page switching"></a><br>
<sub>A tour with demo data: notifications, permission prompts and automatic page switching. <a href="docs/tour-0.6.mp4">Watch the MP4</a></sub></p>

## Quick start

You need an **Android 5+ phone** (Android 6 or later recommended) and a supported computer. USB uses a data cable and USB debugging; Wi-Fi pairing
works without either. Release agents include .NET, so you do not need to install the runtime.

### 1. Install the desktop agent

**Windows 10/11 x64 or Windows 11 ARM64** — paste into a normal PowerShell window:

```powershell
irm https://raw.githubusercontent.com/yucesoymert/sparedeck/main/setup.ps1 | iex
```

**Linux or macOS** — run as your own user:

```sh
curl -fsSL https://raw.githubusercontent.com/yucesoymert/sparedeck/main/setup.sh | bash
```

Setup downloads the latest release, checks its SHA-256 checksum, offers missing dependencies and start-at-login,
and opens the settings at <http://127.0.0.1:8765>. It can also install the Android app over USB.
Run setup again to update or repair the installation while keeping settings and pairings.

> **Windows signing:** release agents are not code-signed.
> SmartScreen or antivirus software may warn or block them. See the [installation warnings](docs/SETUP.md#quick-start). USB debugging should be authorized only on computers you trust.

Read the scripts before running them: [Windows](setup.ps1) · [Linux/macOS](setup.sh).
The [installation guide](docs/SETUP.md) covers options, dependencies, install paths, troubleshooting and uninstalling.

### 2. Connect the phone

| USB | Wi-Fi only |
|---|---|
| Enable **Developer options → USB debugging**, connect a data cable and accept the phone's authorization prompt. Let setup install the app, or use **Install the phone app** under **Settings → General → Phone connection** (shown when the phone doesn't have it). | Install the APK from the [latest release](https://github.com/yucesoymert/sparedeck/releases/latest). Wi-Fi is off by default: open the settings page (tray icon, or `http://127.0.0.1:8765`), turn on **General → Wi-Fi & Tailscale → Let the phone connect without the USB cable**, click **Save**, then **Restart to apply** at the top. Choose **Pair a phone over Wi-Fi**, scan the pairing QR code and confirm the matching check code. |
| Wakes and opens the panel on connection; supports app updates over adb. | No adb or developer options needed; install app updates manually unless you later configure USB. |

The phone app is not in any app store; it comes only from this repository's releases. It runs on Android 5.0 and
newer. An experimental iOS companion (SwiftUI, built from source with Xcode) is documented in
[ios/PhoneBox](ios/PhoneBox/README.md); it has no releases and does not implement the Android-only panel features.

For automatic USB/Wi-Fi fallback, enable Wi-Fi and connect the phone over USB once.
[Connection details and Tailscale setup →](docs/SETUP.md#wi-fi--tailscale)

### 3. Make it yours

Open <http://127.0.0.1:8765> (or double-click the Windows tray icon). Under **Pages**, choose a template, drag and
resize widgets, then **Save**. Use **Live preview** to see unsaved edits with live data.
Swipe, tap the page dots or use the phone's volume keys to move between pages.

<details>
<summary><b>Other installation methods</b></summary>

- **Manual download:** unzip the agent for your system from the [release page](https://github.com/yucesoymert/sparedeck/releases/latest)
  and run it. Install the APK on the phone. Checksums and build provenance accompany the release assets.
- **Scoop (Windows):**

  ```powershell
  scoop bucket add sparedeck https://github.com/yucesoymert/sparedeck
  scoop install main/adb sparedeck/sparedeck
  ```

- **From source:** see the [installation guide](docs/SETUP.md#other-ways-to-install) and [development guide](docs/DEVELOPMENT.md).
- **winget:** manifests are prepared in [packaging/winget](packaging/winget); see the installation guide for details.

</details>

## Pages & templates

Start with Home, System, AI quotas, Sessions, Music, Planner, Automation or a Control Deck template, then adapt the
12 × 6 grid to your phone. Portrait and landscape layouts are supported. Smart Stack puts up to 12 widgets in one slot.

| Home | AI sessions |
|---|---|
| ![Clock, weather, media and PC metrics](docs/screenshots/home.png) | ![Coding sessions and GitHub activity](docs/screenshots/work.png) |
| **System** | **Layout editor** |
| ![CPU, GPU, memory and network charts](docs/screenshots/system.png) | ![Pages and widget settings in the visual editor](docs/screenshots/settings-editor.png) |

Screenshots use demo data. [Browse the template gallery and widgets](docs/GUIDE.md#pages--templates).
Change fonts, size, spacing, corners and surfaces globally or for one page or widget with the [appearance guide](docs/APPEARANCE.md).

## Platform support

| | Windows | Linux | macOS |
|---|---|---|---|
| Release builds | x64 / ARM64 (Windows 11) | x64 / ARM64, glibc | Apple silicon / Intel |
| CPU, RAM, disks, network, processes | ✓ | ✓ | ✓ |
| GPU data | Windows counters; NVIDIA via `nvidia-smi`; extra sensors via [LibreHardwareMonitor](docs/SETUP.md#librehardwaremonitor-on-windows) | NVIDIA / AMD; Intel clock | Apple silicon, when exposed by macOS; discrete AMD GPUs and eGPUs in Intel Macs |
| Media | System media sessions | `playerctl` | `nowplaying-cli`; Spotify / Music fallback |
| Volume | Native | `wpctl` / `pactl` | System output; availability varies by device |
| Agent interface | Tray icon + browser settings | Browser settings | Menu bar icon (SpareDeck.app) + browser settings |

Widgets depend on the host's hardware, installed tools and permissions. Advanced Control Deck features have
[their own platform requirements](docs/CONTROL-DECK.md). Windows on ARM requires Windows 11.
Musl Linux (such as Alpine) has no release build. See the [full compatibility table](docs/SETUP.md#what-works-where).

## Documentation

| Guide | Contents |
|---|---|
| [Installation and connections](docs/SETUP.md) | Setup options, warnings, manual and source installs, USB, Wi-Fi, Tailscale, updates, uninstall and troubleshooting |
| [User guide](docs/GUIDE.md) | Template gallery, widgets, AI integrations, editor, Claude Code prompts, webhooks and automation rules |
| [Appearance](docs/APPEARANCE.md) | Fonts, surfaces, presets, inheritance and live preview |
| [Control Deck](docs/CONTROL-DECK.md) | Audio, media, OBS, shortcuts, tasks, protocols, dependencies and platform limits |
| [Discord widget](docs/DISCORD.md) | Creating the Discord application, connecting it, controls and troubleshooting |
| [Slack widget](docs/SLACK.md) | Connecting Slack, what the widget shows and what stays private |
| [Home Assistant dashboard](docs/HOME-ASSISTANT.md) | Showing a Home Assistant dashboard on the panel, sign-in and addresses |
| [MQTT](docs/MQTT.md) | The broker connection, subscriptions, actions and the MQTT widget |
| [Klipper printers](docs/KLIPPER.md) | Snapmaker U1 and other Klipper printers with Moonraker, and the Klipper printer widget |
| [Bambu Lab printers](docs/BAMBU.md) | Connecting Bambu Lab printers on your network and the Bambu Lab printer widget |
| [Steam widgets](docs/STEAM.md) | Steam friends and friend activity, and the Steam Web API key |
| [GitHub Copilot CLI](docs/COPILOT-CLI.md) | A Copilot CLI session's state on the panel, through its hooks and the webhook API |
| [QNAP NAS](docs/QNAP.md) | Running the agent in Container Station |
| [Development](docs/DEVELOPMENT.md) | Architecture, local demo, builds, tests, widget sources and isolated agent runs |
| [Contributing](CONTRIBUTING.md) | Contribution scope, review expectations, privacy and required checks |
| [Changelog](CHANGELOG.md) | Release history and unreleased changes |
| [Release checklist](docs/RELEASING.md) | Maintainer build, signing and publication workflow |

The [UMIDIGI BISON extras](extras/umidigi-bison) contain the reversible, no-root tune-up used on the original development phone.

## Security & privacy

The desktop settings server listens on `127.0.0.1:8765`. USB reaches the agent through `adb reverse` on a loopback
port of its own, over TLS pinned like Wi-Fi, with a key the phone app makes and the agent reads over adb.
Optional Wi-Fi uses HTTPS on port 8766 with a pinned certificate and a paired key. Settings and pairing endpoints
stay local. The phone requests configured actions by ID; commands and integration credentials stay on the computer.

SpareDeck has no telemetry, analytics or accounts of its own. Optional widgets and integrations contact external
services for weather, quotas, GitHub and other data, and the agent checks GitHub for updates.
Supported public feeds can fall back through the agent over USB when the phone has no internet.
The [privacy policy](PRIVACY.md) lists outbound connections and how to disable them.
Read the [security details](docs/GUIDE.md#security--privacy). To report a vulnerability, follow [SECURITY.md](SECURITY.md).

## Development

The agent uses **.NET 10**; the Android app uses **Kotlin and a WebView** with plain JavaScript widgets. The
optional iOS app is SwiftUI + `WKWebView` and reuses the Android panel assets; see
[ios/PhoneBox/README.md](ios/PhoneBox/README.md).
For Android builds, install **JDK 17** and **Android SDK Platform 35** (the SDK the app is built with; the app itself
runs on Android 5.0, API 21, and later).
Preview the panel and editor from source with Python 3, using simulated data:

```sh
python tools/demo-server.py
```

Open <http://127.0.0.1:8790/panel/> or <http://127.0.0.1:8790/settings/>.
See [development commands](docs/DEVELOPMENT.md#development) for running the agent, building the APK and testing changes.
Contributions are welcome; start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
