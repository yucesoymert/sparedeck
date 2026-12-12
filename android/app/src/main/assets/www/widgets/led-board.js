// LED board: the clock widget with options.led shows the weather and the time the way a dot-matrix panel does,
// by lighting LEDs of one fixed grid. Every lit dot is a grid LED; nothing is drawn between them.
// It wraps W.clock instead of being a widget type of its own, because the agent drops widget types it doesn't know.
import { D, LOCALE, cfg, h, haptic, hour12, pad, safeFetch, store, wxDeg } from '../main.js';
import { dotWave } from './dot-wave.js';
import { digitalClock } from './digital-clock.js';
import { flightBoard } from './flight-board.js';
import { W } from '../registry.js';

// ponytail: one fixed layout for an 88 × 37 grid, sized for a landscape phone; on other shapes the spare room around
// it is filled with more unlit LEDs, so the board still reaches every edge
const COLS = 88, ROWS = 37, R = COLS - 2; // R: the right edge text lines up on
// how far right of the board's edge the sky is drawn; at 4 a two-digit temperature still fits at double size beside it
const SKY_X = 4;
const C = { sun: '#ffb020', moon: '#efe6c4', cloud: '#d9dee8', rain: '#4f8dff', snow: '#ffffff', bolt: '#ffd400',
  text: '#f4f4f4', dim: '#8d939c', line: '#3b5bff', city: '#9cc8ff', flake: '#5d6977', off: '#161616' };

// 5 × 7 font, '#' lit; narrow glyphs are narrower strings. Letters the font lacks are skipped.
const FONT = Object.fromEntries(Object.entries({
  0: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', 1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
  2: '.###.|#...#|....#|...#.|..#..|.#...|#####', 3: '#####|...#.|..#..|...#.|....#|#...#|.###.',
  4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '..##.|.#...|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|.#...|.#...|.#...',
  8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|...#.|.##..',
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '.###.|..#..|..#..|..#..|..#..|..#..|.###.', J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|#...#|##..#|#.#.#|#..##|#...#|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
  W: '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  Ç: '.###.|#...#|#....|#....|#...#|.###.|..#..', Ş: '.####|#....|.###.|....#|....#|####.|..#..',
  Ğ: '.###.|.....|.####|#....|#..##|#...#|.###.', Ö: '.#.#.|.....|.###.|#...#|#...#|#...#|.###.',
  Ü: '.#.#.|.....|#...#|#...#|#...#|#...#|.###.', İ: '..#..|.....|.###.|..#..|..#..|..#..|.###.',
  '°': '.#.|#.#|.#.|...|...|...|...', ':': '.|.|#|.|#|.|.', '-': '....|....|....|####|....|....|....',
  ' ': '..|..|..|..|..|..|..',
}).map(([k, v]) => [k, v.split('|')]));

// 3 × 5, only what the small label needs
const SMALL = { F: ['###', '#..', '##.', '#..', '#..'], E: ['###', '#..', '##.', '#..', '###'], L: ['#..', '#..', '#..', '#..', '###'] };

const width = (s, k = 1, font = FONT) => ([...s].reduce((n, ch) => n + (font[ch] ? font[ch][0].length + 1 : 0), 0) - 1) * k;

function board() {
  const px = new Array(COLS * ROWS).fill(null);
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < COLS && y < ROWS) px[y * COLS + x] = c; };
  const disc = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) set(cx + x, cy + y, c); };
  const text = (s, x, y, c, right = false, k = 1, font = FONT) => { // k: each font pixel lights k × k LEDs
    if (right) x -= width(s, k, font);
    for (const ch of s) {
      const g = font[ch]; if (!g) continue;
      g.forEach((row, j) => [...row].forEach((b, i) => { if (b === '#') for (let u = 0; u < k; u++) for (let v = 0; v < k; v++) set(x + i * k + u, y + j * k + v, c); }));
      x += (g[0].length + 1) * k;
    }
  };
  return { px, set, disc, text };
}

// the weather picture, left part of the board; codes are WMO (Open-Meteo), as in main.js WX
function drawSky(b, code, day) {
  const cloud = (x, y, c = C.cloud) => { b.disc(x + 6, y + 6, 5, c); b.disc(x + 13, y + 4, 7, c); b.disc(x + 20, y + 7, 4, c); for (let i = x + 2; i <= x + 22; i++) for (let j = y + 7; j <= y + 11; j++) b.set(i, j, c); };
  const sun = (cx, cy, r) => {
    b.disc(cx, cy, r, C.sun);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; for (let d = r + 2; d <= r + 4; d++) b.set(cx + Math.cos(a) * d, cy + Math.sin(a) * d, C.sun); }
  };
  const moon = (cx, cy, r) => { b.disc(cx, cy, r, C.moon); b.disc(cx + 4, cy - 3, r - 1, null); };
  const clear = code <= 1, partly = code === 2;
  if (clear) return day ? sun(14, 14, 9) : moon(14, 14, 9);
  if (partly) { day ? sun(19, 10, 6) : moon(19, 10, 6); cloud(1, 14); return; }
  cloud(2, 10);
  const wet = (code >= 51 && code <= 67) || (code >= 80 && code <= 82), snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
  if (wet) for (let i = 0; i < 5; i++) { const x = 6 + i * 4; b.set(x, 25, C.rain); b.set(x - 1, 27, C.rain); b.set(x - 2, 29, C.rain); }
  if (snow) for (let i = 0; i < 5; i++) { b.set(6 + i * 4, 25 + (i % 2) * 3, C.snow); b.set(8 + i * 4, 30 - (i % 2) * 3, C.snow); }
  if (code >= 95) [[14, 23], [13, 24], [12, 25], [15, 25], [14, 26], [13, 27], [12, 28], [11, 29]].forEach(([x, y]) => b.set(x, y, C.bolt));
  if (code === 45 || code === 48) for (let x = 3; x <= 24; x += 2) { b.set(x, 25, C.dim); b.set(x + 1, 28, C.dim); }
}

// wx: { code, day, temp, feels } in °C, or null while it loads; city: the name shown, upper-case
function compose(now, wx, city) {
  const b = board();
  const H = now.getHours(), h12 = hour12();
  b.text(`${h12 ? String(H % 12 || 12) : pad(H)}:${pad(now.getMinutes())}`, R, 2, C.text, true);
  const colon = R - width(pad(now.getMinutes())) - 2;
  if (now.getSeconds() % 2) { b.set(colon, 4, C.dim); b.set(colon, 6, C.dim); } // the colon dims every other second
  if (city) b.text(city, R, 12, C.city, true);
  if (!wx) return b.px;
  const sky = board(); drawSky(sky, wx.code, wx.day);
  sky.px.forEach((c, i) => { if (c) b.set(i % COLS + SKY_X, Math.floor(i / COLS), c); });
  // the current temperature, big, then a blue line and what it feels like (the way the photo splits its columns)
  // the label in the small font, so the column stays narrow and the big temperature gets room
  const feels = wxDeg(wx.feels) + '°', line = R - Math.max(width('FEEL', 1, SMALL), width(feels)) - 4, temp = wxDeg(wx.temp) + '°';
  const k = line - 4 - width(temp, 2) >= 29 + SKY_X ? 2 : 1; // double size unless it would run into the sky
  b.text(temp, line - 4, k === 2 ? 21 : 24, C.text, true, k);
  for (let y = 21; y <= 35; y++) b.set(line, y, C.line);
  b.text('FEEL', R, 22, C.dim, true, 1, SMALL);
  b.text(feels, R, 29, C.text, true);
  return b.px;
}

// winter: snow drifting down the unlit LEDs, never over a lit one
// ponytail: Dec–Feb by the phone's calendar (northern hemisphere); a southern-hemisphere user would want Jun–Aug
const winter = (d) => [11, 0, 1].includes(d.getMonth());
function snowfall(px, flakes) {
  for (const f of flakes) {
    f.y += 1; if (Math.random() < 0.3) f.x += Math.random() < 0.5 ? -1 : 1;
    if (f.y >= ROWS || f.x < 0 || f.x >= COLS) { f.y = 0; f.x = Math.floor(Math.random() * COLS); }
    if (!px[f.y * COLS + f.x]) px[f.y * COLS + f.x] = C.flake;
  }
  return px;
}

// one city's current weather: names are geocoded once (kept in storage), forecasts kept for 15 minutes
let places = null; const skies = {}; // places is read on first use: main.js (store) isn't initialised yet when this loads
async function sky(name) {
  const s = skies[name];
  if (s && (s.busy || Date.now() - s.at < 15 * 60_000)) return;
  skies[name] = { ...s, busy: true, at: s?.at || 0 };
  try {
    places = places ?? store.get('led-places', {});
    let p = places[name];
    if (!p) {
      const g = await (await safeFetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(name)}&language=${encodeURIComponent(LOCALE.slice(0, 2))}`)).json();
      const r = g?.results?.[0]; if (!r) throw new Error('unknown place');
      p = places[name] = { lat: r.latitude, lon: r.longitude, name: r.name };
      store.set('led-places', places);
    }
    const w = await (await safeFetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,weather_code,is_day&timezone=auto`)).json();
    if (!w?.current) throw new Error('no forecast');
    skies[name] = { at: Date.now(), name: p.name, data: w.current };
  } catch (_) {
    skies[name] = { ...skies[name], busy: false, at: Date.now() - 13 * 60_000 }; // try again in 2 minutes
  }
}
const fromCurrent = (c) => c && { code: c.weather_code, day: c.is_day !== 0, temp: c.temperature_2m, feels: c.apparent_temperature };

// ponytail: the unlit LEDs are drawn once per canvas size, onto a canvas of their own; a repaint copies that and draws
// the lit LEDs in one path per colour: ~20 fills instead of ~5000, so the snow no longer stutters on an old phone
let unlit = null; // { key, canvas }
function paint(canvas, px) {
  const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  if (!r.width || !r.height) return;
  if (canvas.width !== Math.round(r.width * dpr)) { canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr); }
  const W = canvas.width, H = canvas.height, p = Math.min(W / COLS, H / ROWS), ox = (W - p * COLS) / 2, oy = (H - p * ROWS) / 2;
  if (unlit?.key !== W + 'x' + H) {
    // the whole canvas, the margins around the grid too, on the grid's own pitch
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const u = c.getContext('2d'), rad = p * 0.38;
    u.fillStyle = C.off; u.beginPath();
    for (let y = oy % p + p / 2; y < H; y += p) for (let x = ox % p + p / 2; x < W; x += p) { u.moveTo(x + rad, y); u.arc(x, y, rad, 0, 7); }
    u.fill();
    unlit = { key: W + 'x' + H, canvas: c };
  }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, W, H);
  g.drawImage(unlit.canvas, 0, 0);
  const byColour = new Map();
  px.forEach((c, i) => { if (c) { if (!byColour.has(c)) byColour.set(c, []); byColour.get(c).push(i); } });
  for (const [alpha, k] of [[0.16, 0.75], [1, 0.42]]) { // a soft glow, then the lit LED over it
    g.globalAlpha = alpha;
    const rad = p * k;
    for (const [c, list] of byColour) {
      g.fillStyle = c; g.beginPath();
      for (const i of list) { const x = ox + (i % COLS + 0.5) * p, y = oy + (Math.floor(i / COLS) + 0.5) * p; g.moveTo(x + rad, y); g.arc(x, y, rad, 0, 7); }
      g.fill();
    }
  }
  g.globalAlpha = 1;
}

// The LED board scene. options.cities: names to cycle through (every 20 s, or on a tap); without it, the panel's
// own weather and city.
function ledBoard(el, o) {
  const cities = Array.isArray(o.cities) ? o.cities.filter((c) => typeof c === 'string' && c.trim()).slice(0, 8) : [];
  const canvas = document.createElement('canvas');
  canvas.className = 'led-board';
  canvas.style.cssText = 'display:block;width:100%;height:100%';
  canvas.setAttribute('role', 'img');
  el.append(canvas);
  let last = '', taps = 0, flakes = null, timer = 0, shown = false;
  const current = () => {
    if (!cities.length) return { wx: fromCurrent(D.weather?.current), city: cfg.weather?.city || '' };
    const name = cities[(Math.floor(Date.now() / 20_000) + taps) % cities.length];
    sky(name);
    return { wx: fromCurrent(skies[name]?.data), city: skies[name]?.name || name };
  };
  const stop = () => { clearInterval(timer); timer = 0; };
  const draw = () => {
    if (!canvas.isConnected) return stop();
    const now = new Date(), { wx, city } = current();
    let px = compose(now, wx, city.toLocaleUpperCase(LOCALE));
    if (flakes) px = snowfall(px, flakes);
    const key = px.join() + canvas.clientWidth + 'x' + canvas.clientHeight;
    if (key !== last) { last = key; paint(canvas, px); } // repaint only when a LED changes
    canvas.setAttribute('aria-label', [city, wx ? wxDeg(wx.temp) + '°' : '', now.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })].filter(Boolean).join(', '));
  };
  canvas.addEventListener('click', () => { taps++; draw(); });
  const update = () => {
    if (!shown) return;
    const snowing = winter(new Date());
    if (snowing && !flakes) flakes = Array.from({ length: 24 }, () => ({ x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }));
    if (!snowing) flakes = null;
    // the snow moves between the ticks, only while this page is on screen
    if (flakes && !timer && !document.hidden) timer = setInterval(() => { const r = canvas.getBoundingClientRect(); if (!canvas.isConnected || (r.right > 0 && r.left < innerWidth)) draw(); }, 600);
    if ((document.hidden || !flakes) && timer) stop();
    draw();
  };
  return { show(on) { shown = on; if (on) update(); else stop(); }, update, destroy: stop };
}

// The screens of the first page, in order; a swipe up shows the next (after the last, the first again), down the one before.
// Add a screen here: a function (element, options) -> { show(on), update?(), destroy?() }.
// the On air scene is the On air widget (pc.js) dressed as a studio sign (.scene-onair in style.css): lit while the
// PC's microphone is in use, OBS records or streams, or the pushed value "onair" is on; its words stay English, as on a real sign
// the sign's letters: heavy, square, condensed block capitals (no such font on the phone), one path, holes by evenodd
const ON_AIR = 'M0 2Q0 0 2 0H44Q46 0 46 2V98Q46 100 44 100H2Q0 100 0 98ZM18 19V81H28V19Z' // O
  + 'M52 0H70L84 54V0H100V100H82L68 46V100H52Z' // N
  + 'M128 0H154L166 100H148L146 84H136L134 100H116ZM137 66H145L142 24H140Z' // A
  + 'M172 0H190V100H172Z' // I
  + 'M196 0H236Q244 0 244 9V41Q244 50 237 53L246 100H228L222 57H214V100H196ZM214 18V40H224Q226 40 226 38V20Q226 18 224 18Z'; // R
const onAir = (el) => {
  const w = W.onair.create(el, { o: { text: 'ON AIR' } }), sign = el.querySelector('.oa-sign');
  sign.innerHTML = `<svg viewBox="0 0 246 100" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" d="${ON_AIR}"/></svg>`;
  sign.setAttribute('role', 'img'); sign.setAttribute('aria-label', 'ON AIR'); // its words stay English, as on a real sign
  // a tap swaps the cream panel for black (kept on this phone, store 'oa-dark'); a swipe's click is swallowed by the stack
  el.classList.toggle('dark', store.get('oa-dark', false) === true);
  el.addEventListener('click', () => store.set('oa-dark', el.classList.toggle('dark')));
  return { show(on) { if (on) w.update(); }, update: w.update };
};
const SCENES = { board: ledBoard, wave: dotWave, digital: digitalClock, flights: flightBoard, onair: onAir };
let sceneAt = 0; // kept across layout rebuilds, so a settings save doesn't jump back to the first screen

const clock = W.clock.create;
W.clock.create = (box, ctx) => {
  const o = ctx.o || {};
  if (!o.led) return clock(box, ctx);
  const names = (Array.isArray(o.scenes) ? o.scenes : Object.keys(SCENES)).filter((n) => SCENES[n]);
  // pan-x: a sideways swipe still turns the page (the pager scrolls), an up or down one is ours
  const stack = h('div', 'scene-stack'), track = h('div', 'scene-track'), dots = h('div', 'scene-dots');
  stack.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;touch-action:pan-x;background:#0a0a0a';
  track.style.cssText = 'height:100%;transition:transform .45s cubic-bezier(.2,.7,.2,1)';
  dots.style.cssText = 'position:absolute;right:6px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px;pointer-events:none';
  const scenes = names.map((n) => {
    const el = h('div', 'scene scene-' + n);
    el.style.cssText = 'height:100%;position:relative';
    track.append(el);
    dots.append(h('i', null));
    return SCENES[n](el, o);
  });
  stack.append(track);
  if (scenes.length > 1) stack.append(dots);
  box.append(stack);
  const go = (i, animate = true) => {
    sceneAt = (i + scenes.length) % scenes.length;
    track.style.transition = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : 'none';
    track.style.transform = `translateY(${-sceneAt * 100}%)`;
    scenes.forEach((s, n) => s.show(n === sceneAt));
    [...dots.children].forEach((d, n) => { d.style.cssText = `width:5px;height:5px;border-radius:50%;background:${n === sceneAt ? '#e8f1f7' : '#3a3f46'}`; });
  };
  go(sceneAt, false);
  let down = null, swiped = false;
  stack.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: Date.now() }; swiped = false; });
  stack.addEventListener('pointerup', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y, quick = Date.now() - down.t < 800;
    down = null;
    if (quick && Math.abs(dy) >= 40 && Math.abs(dy) > Math.abs(dx) * 1.3) { swiped = true; haptic(); go(sceneAt + (dy < 0 ? 1 : -1)); }
  });
  stack.addEventListener('pointercancel', () => { down = null; }); // the pager took it: a page turn
  stack.addEventListener('click', (e) => { if (swiped) { e.stopPropagation(); swiped = false; } }, true); // a swipe is not a tap
  return {
    needs: ['tick', 'weather', 'state', 'push'],
    update() { scenes[sceneAt].update?.(); },
    destroy() { scenes.forEach((s) => s.destroy?.()); },
  };
};

export const _test = { FONT, SMALL, SKY_X, width, compose, drawSky, board, snowfall, C, COLS, ROWS, R }; // for tools/ui-tests/led-board.spec.js
