// JPEG encoding in a worker: on a page's main thread Chrome waits for an idle moment before convertToBlob encodes a
// JPEG, up to a second, and this hidden document never has one. In a worker it encodes at once.
const canvas = new OffscreenCanvas(1, 1), g = canvas.getContext('2d', { willReadFrequently: true });
onmessage = async ({ data: { frame, quality } }) => {
  if (canvas.width !== frame.displayWidth || canvas.height !== frame.displayHeight) {
    canvas.width = frame.displayWidth; canvas.height = frame.displayHeight;
  }
  g.drawImage(frame, 0, 0);
  frame.close();
  postMessage(await canvas.convertToBlob({ type: 'image/jpeg', quality }));
};
