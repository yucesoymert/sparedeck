// Dot wave: a scene of the LED board's stack. A glow rises from the bottom with a wavy top edge, soft bubbles drift up
// through it and a touch lights the spot under the finger. It is drawn as braille-style cells of 2 × 4 small dots:
// a brightness field is sampled at every dot and an ordered (Bayer) dither decides which dots light, so smooth
// gradients come out as dot patterns; each cell takes one colour of a dark-blue-to-white ramp by its mean brightness.
// The technique and the shape of its wave follow the footer of cobanov.dev; this is our own implementation of it.
// A tap steps the colours (blue, flame, purple); a swipe doesn't, the stack swallows its click (led-board.js).
import { store } from '../main.js';

const GAP = 3, DOT = 1.8;                    // CSS px between dots, and a dot's size
const CW = 2 * GAP, CH = 4 * GAP + 1;         // a cell: 2 dots wide, 4 tall, a pixel between cell rows
// dark to bright, one ramp per palette
export const RAMPS = {
  blue: ['#1d3fb8', '#2556d6', '#3271e6', '#4c90ee', '#7fb3f2', '#b9d6f5', '#e8f1f7'],
  flame: ['#7a0d06', '#b3190b', '#e0360f', '#f5611a', '#ff8f1f', '#ffc341', '#fff0c4'],
  purple: ['#3b1478', '#5320a3', '#6d32c8', '#8b52e2', '#ab7ded', '#cfaef6', '#f0e6fb'],
};
const ABGR = Object.fromEntries(Object.entries(RAMPS).map(([k, r]) => [k, r.map((h) => { const n = parseInt(h.slice(1), 16); return 0xff000000 | (n & 0xff) << 16 | (n >> 8 & 0xff) << 8 | n >> 16; })]));
const NAMES = Object.keys(RAMPS);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const FPS = 30;

/** Fills el with the scene; returns { show(on), destroy() }. It animates only while shown and on screen. */
export function dotWave(el) {
  const canvas = document.createElement('canvas');
  canvas.className = 'dot-wave';
  // the top fades into the background, so the glow seems to come up from below the screen
  canvas.style.cssText = 'display:block;width:100%;height:100%;-webkit-mask-image:linear-gradient(transparent,#000 45%);mask-image:linear-gradient(transparent,#000 45%)';
  el.append(canvas);
  // ponytail: the palette is kept on this phone only (store 'dw-ramp'), like the digital clock's colour
  let RAMP;
  const paint = (name) => { if (!RAMPS[name]) name = NAMES[0]; RAMP = ABGR[name]; canvas.dataset.palette = name; };
  paint(store.get('dw-ramp', NAMES[0]));
  const g = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, dpr = 1, nx = 0, ny = 0, field, xs, ys, wave, img, pix, size = 1, bubbles = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296; // repeatable, so every start looks alike
  const touch = { x: 0, y: 0, tx: 0, ty: 0, k: 0, target: 0 };

  const bubble = (anywhere) => {
    const r = (0.08 + rnd() * 0.11) * H;
    return { x: W * (0.04 + rnd() * 0.92), y: anywhere ? rnd() * (H + r) : H + r * 0.4, r, speed: H * (0.035 + rnd() * 0.06),
      sway: 6 + rnd() * 20, freq: 0.25 + rnd() * 0.5, phase: rnd() * 6.28, age: 0 };
  };
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    W = Math.round(r.width); H = Math.round(r.height); dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    img = g.createImageData(canvas.width, canvas.height); pix = new Uint32Array(img.data.buffer);
    size = Math.max(1, Math.round(DOT * dpr));
    nx = Math.ceil(W / CW) * 2; ny = Math.ceil(H / CH) * 4;
    field = new Float32Array(nx * ny); wave = new Float32Array(nx);
    xs = Float32Array.from({ length: nx }, (_, i) => (i >> 1) * CW + (i & 1) * GAP + GAP / 2);
    ys = Float32Array.from({ length: ny }, (_, j) => (j >> 2) * CH + (j & 3) * GAP + GAP / 2);
    seed = 7; bubbles = Array.from({ length: Math.max(8, Math.min(24, Math.round(W / 70))) }, () => bubble(true));
    return true;
  };
  // adds a soft round blob (squashed a little vertically) to the field
  const blob = (cx, cy, r, k) => {
    const r2 = r * r, reach = r * 2.4;
    const i0 = Math.max(0, Math.floor((cx - reach) / GAP) - 1), i1 = Math.min(nx - 1, Math.ceil((cx + reach) / GAP) + 1);
    const j0 = Math.max(0, Math.floor((cy - reach / 0.78) / CH * 4) - 1), j1 = Math.min(ny - 1, Math.ceil((cy + reach / 0.78) / CH * 4) + 1);
    for (let j = j0; j <= j1; j++) {
      const dy = (ys[j] - cy) * 0.78, dy2 = dy * dy;
      if (dy2 > r2 * 6) continue;
      for (let i = i0; i <= i1; i++) { const dx = xs[i] - cx, d2 = dx * dx + dy2; if (d2 < r2 * 6) field[j * nx + i] += k * Math.exp(-d2 / r2); }
    }
  };
  const frame = (t, dt) => {
    const fall = H * 0.11; // how fast the glow fades going up
    for (let i = 0; i < nx; i++) { const x = xs[i]; wave[i] = 16 * Math.sin(x * 0.011 + t * 0.5) + 9 * Math.sin(x * 0.029 - t * 0.8) + 4 * Math.sin(x * 0.067 + t * 1.6); }
    for (let j = 0; j < ny; j++) {
      const up = H - ys[j] - 14, row = j * nx;
      for (let i = 0; i < nx; i++) field[row + i] = up > H * 0.7 ? 0 : Math.exp(-(up - wave[i]) / fall);
    }
    bubbles.forEach((b, n) => {
      b.age += dt; b.y -= b.speed * dt;
      if (b.y < -b.r) { b = bubbles[n] = bubble(false); }
      const rise = Math.min(1, Math.max(0, b.y / H)), fade = Math.min(1, b.y / (H * 0.45));
      if (fade > 0) blob(b.x + Math.sin(b.age * b.freq + b.phase) * b.sway, b.y, b.r * (0.4 + 0.6 * rise), fade);
    });
    if (touch.k > 0.01) blob(touch.x, touch.y, H * 0.15, 1.2 * touch.k);
    // dither: a dot lights when its brightness beats its Bayer threshold; the cell's mean picks the colour
    pix.fill(0);
    const lit = new Uint8Array(8), cw = canvas.width;
    for (let cy = 0; cy < ny / 4; cy++) for (let cx = 0; cx < nx / 2; cx++) {
      let sum = 0, any = 0;
      for (let d = 0; d < 8; d++) {
        const i = cx * 2 + (d >> 2), j = cy * 4 + (d & 3), v = field[j * nx + i];
        const m = v <= 0.06 ? 0 : Math.min(1, v - 0.06) ** 0.8;
        sum += m; lit[d] = m > BAYER[(j & 3) * 4 + (i & 3)] ? 1 : 0; any += lit[d];
      }
      if (!any) continue;
      const colour = RAMP[Math.min(RAMP.length - 1, Math.floor((sum / 8) ** 1.35 * RAMP.length))];
      for (let d = 0; d < 8; d++) {
        if (!lit[d]) continue;
        const px = Math.round((xs[cx * 2 + (d >> 2)] - DOT / 2) * dpr), py = Math.round((ys[cy * 4 + (d & 3)] - DOT / 2) * dpr);
        if (px < 0 || py < 0 || px + size > cw || py + size > canvas.height) continue;
        for (let v = 0; v < size; v++) pix.fill(colour, (py + v) * cw + px, (py + v) * cw + px + size);
      }
    }
    g.putImageData(img, 0, 0);
  };

  let shown = false, onScreen = false, raf = 0, last = 0, acc = 0, clock = 0;
  const loop = (now) => {
    raf = 0;
    if (!shown || !onScreen || document.hidden) return;
    if (!pix && !resize()) { raf = requestAnimationFrame(loop); return; }
    const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now; acc += dt;
    touch.k += (touch.target - touch.k) * Math.min(1, dt * 5);
    touch.x += (touch.tx - touch.x) * Math.min(1, dt * 10); touch.y += (touch.ty - touch.y) * Math.min(1, dt * 10);
    // a little early rather than late: on a 60 Hz screen every second refresh, not every third
    if (acc >= 1 / FPS - 0.004) { const step = still.matches ? 0 : acc; clock += step; frame(clock, step); acc = 0; }
    // reduced motion: one still frame, then only while a touch is fading in or out
    if (!still.matches || Math.abs(touch.target - touch.k) > 0.01) raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
  const io = new IntersectionObserver((e) => { onScreen = e.at(-1)?.isIntersecting ?? false; if (onScreen) run(); });
  io.observe(canvas);
  const onVisible = () => { if (!document.hidden) run(); };
  document.addEventListener('visibilitychange', onVisible);
  const ro = new ResizeObserver(() => { if (resize() && !raf) frame(clock, 0); });
  ro.observe(canvas);
  const at = (e) => { const r = canvas.getBoundingClientRect(); touch.tx = e.clientX - r.left; touch.ty = e.clientY - r.top; };
  canvas.addEventListener('pointerdown', (e) => { at(e); if (touch.k < 0.01) { touch.x = touch.tx; touch.y = touch.ty; } touch.target = 1; run(); });
  canvas.addEventListener('pointermove', (e) => { if (touch.target) at(e); });
  canvas.addEventListener('click', () => { const next = NAMES[(NAMES.indexOf(canvas.dataset.palette) + 1) % NAMES.length]; store.set('dw-ramp', next); paint(next); run(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => canvas.addEventListener(t, () => { touch.target = 0; run(); }));

  return {
    show(on) { shown = on; if (on) run(); },
    destroy() { shown = false; io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVisible); if (raf) cancelAnimationFrame(raf); },
  };
}
