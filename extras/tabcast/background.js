// Click: cast this tab to the phone. Click again (on any tab): stop. The capture runs in an offscreen document, since a
// service worker has no MediaStream.
chrome.action.onClicked.addListener(async (tab) => {
  if (await chrome.offscreen.hasDocument()) {
    await chrome.offscreen.closeDocument(); // ends the capture: the tab plays its sound itself again
    await chrome.action.setBadgeText({ text: '' });
    await chrome.action.setTitle({ title: chrome.runtime.getManifest().action.default_title });
    return;
  }
  const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tab.id });
  await chrome.offscreen.createDocument({ url: `offscreen.html#${streamId}`, reasons: ['USER_MEDIA'], justification: 'Sends the tab picture to the SpareDeck phone' });
  await chrome.action.setBadgeBackgroundColor({ color: '#0d9488' });
  await chrome.action.setBadgeText({ text: 'ON' });
});

// the cast ends by itself (the tab was closed): clear the badge
chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.sent !== undefined) {
    chrome.action.setBadgeText({ text: String(msg.sent) });
    chrome.action.setTitle({ title: `Casting: ${msg.sent} frames a second sent, ${msg.got} from the tab (click to stop)` });
    return;
  }
  if (msg === 'ended') chrome.offscreen.closeDocument().catch(() => {}).finally(() => chrome.action.setBadgeText({ text: '' }));
});
