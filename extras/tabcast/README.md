# SpareDeck Tab Cast

A Chrome extension that shows a browser tab on the phone, even while the tab is in the background or the window is
minimized. The sound keeps playing on the computer. Works in Chrome, Edge, Brave and Arc. Sites with DRM (Netflix,
Disney+) send a black picture.

## Install

1. Open `chrome://extensions` and turn on **Developer mode**.
2. **Load unpacked** and choose this folder (`extras/tabcast`).
3. Pin it from the 🧩 menu so its button stays in the toolbar.

## Use

1. Add the **Tab cast** widget to a page. On a page of its own it fills the screen.
2. On the tab you want to show, click the extension's button. The badge shows the frames sent each second (up to 30).
3. Press `F` on a YouTube video to show only the video: Chrome keeps a captured tab's fullscreen inside the tab.
4. Click the button again to stop.

The extension sends frames only to the agent on this computer (`127.0.0.1:8765`), and the agent accepts them only from
this extension: its id is fixed by the `key` in `manifest.json`.
