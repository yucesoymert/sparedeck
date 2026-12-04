// The captured tab, as JPEG frames to the SpareDeck agent (TabCast.cs), at most one upload at a time: a frame that comes
// while one is on its way is dropped, so a slow link lowers the frame rate instead of building a queue.
const AGENT = 'http://127.0.0.1:8765/api/tabcast';
const QUALITY = 0.7;

(async () => {
  const id = location.hash.slice(1);
  const src = { chromeMediaSource: 'tab', chromeMediaSourceId: id };
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { mandatory: src },
    video: { mandatory: { ...src, maxWidth: 1280, maxHeight: 720, maxFrameRate: 30 } },
  });
  // capturing a tab mutes it: play its sound on this computer again
  const audio = new AudioContext();
  audio.createMediaStreamSource(stream).connect(audio.destination);

  const reader = new MediaStreamTrackProcessor({ track: stream.getVideoTracks()[0] }).readable.getReader();
  // frames the tab gave and frames sent, each second: the badge shows what reaches the phone, the tooltip both
  let got = 0, sent = 0, busy = false;
  setInterval(() => { chrome.runtime.sendMessage({ got, sent }); got = sent = 0; }, 1000);
  const encoder = new Worker('encode.js');
  encoder.onmessage = ({ data: jpeg }) => {
    fetch(AGENT, { method: 'POST', body: jpeg, headers: { 'Content-Type': 'image/jpeg' } })
      .then(() => { sent++; })
      .catch(() => {}) // the agent is closed: try again with the next frame
      .finally(() => { busy = false; });
  };
  for (;;) {
    const { value: frame, done } = await reader.read();
    if (done) break;
    got++;
    if (busy) { frame.close(); continue; }
    busy = true;
    encoder.postMessage({ frame, quality: QUALITY }, [frame]);
  }
  chrome.runtime.sendMessage('ended');
})();
