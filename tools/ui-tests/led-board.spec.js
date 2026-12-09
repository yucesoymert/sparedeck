const { test, expect } = require('@playwright/test');

// The LED board (a clock widget with options.led) lights LEDs of one fixed grid: the sky on the left, the time, the
// city, the temperature and what it feels like on the right, and in winter snow on the unlit LEDs. These checks read
// the grid itself, so they fail when a glyph, the clock, a column or a sky lands on the wrong LEDs.
test.use({ timezoneId: 'UTC', locale: 'en-US' });

test('draws the time, the sky, the weather and the canvas on fixed LEDs', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T12:34:00Z') });
  await page.addInitScript(() => {
    const config = JSON.stringify({
      display: { language: 'en' }, night: { enabled: false }, rules: [], shortcuts: [],
      pages: [{ id: 'calm', title: 'Calm', widgets: [{ id: 'b', type: 'clock', x: 0, y: 0, w: 12, h: 6, options: { led: true } }] }],
    });
    localStorage.setItem('cfg', config);
    localStorage.setItem('pb-demo-config', config);
  });
  await page.goto('/panel/');
  await expect(page.locator('.w-clock canvas.led-board')).toBeVisible();
  await expect(page.locator('.w-clock .clock')).toHaveCount(0); // the board replaces the text clock

  const r = await page.evaluate(async () => {
    const { _test: { FONT, SMALL, SKY_X, width, compose, drawSky, board, snowfall, C, COLS, ROWS, R } } = await import('/panel/widgets/led-board.js');
    const at = (px, x, y) => px[y * COLS + x];
    const glyphs = Object.entries(FONT).filter(([, g]) => g.length !== 7 || g.some((row) => row.length !== g[0].length)).map(([k]) => k);
    const t = new Date(2026, 0, 1, 12, 34, 0), px = compose(t, null, ''), odd = compose(new Date(2026, 0, 1, 12, 34, 1), null, '');
    const colon = R - width('34') - 2;
    const sky = (code, day) => { const b = board(); drawSky(b, code, day); return b.px; };
    const wx = compose(t, { code: 0, day: true, temp: 6, feels: 1 }, 'BURSA');
    const line = R - Math.max(width('FEEL', 1, SMALL), width('1°')) - 4;
    const lit = (p) => p.filter(Boolean).length;
    const flakes = [{ x: 3, y: ROWS - 1 }, { x: 14, y: 13 }], snowy = snowfall(wx.slice(), flakes);
    return {
      glyphs, width: width('12:34'), big: width('6°', 2),
      // "12:34" ends on column R-1: the 4's right column, row 2+4 is its crossbar
      fourBar: at(px, R - 1, 6), leftOfClock: at(px, R - width('12:34') - 1, 2),
      colonOn: [at(px, colon, 4), at(px, colon, 6)], colonOdd: at(odd, colon, 4), colonGap: at(px, colon, 5),
      city: at(wx, R - width('BURSA'), 12), line: [at(wx, line, 21), at(wx, line, 34)],
      // the small label is 5 LEDs tall: its L's foot on row 26, nothing on row 27 under it
      label: [at(wx, R - 3, 26), at(wx, R - 3, 27)],
      bigTemp: lit(wx.slice(21 * COLS, 35 * COLS).map((c, i) => (i % COLS > 28 && i % COLS < line ? c : null))),
      skyShifted: [at(wx, 14 + SKY_X, 14), compose(t, { code: 0, day: true, temp: 12, feels: 1 }, '').slice(21 * COLS, 35 * COLS).filter((c, i) => c && i % COLS >= 29 + SKY_X && i % COLS < 60).length],
      sun: at(sky(0, true), 14, 14), moonCut: at(sky(0, false), 18, 11), moon: at(sky(0, false), 10, 16),
      rain: sky(61, true).filter((c) => c === C.rain).length, snow: sky(71, true).filter((c) => c === C.snow).length,
      // snow wraps to the top, and never covers a lit LED (the sun's centre stays sun)
      flakeWrapped: flakes[0].y === 0, sunKept: at(snowy, 14, 14), flakesShown: lit(snowy) - lit(wx),
      C,
    };
  });
  expect(r.glyphs).toEqual([]);                    // every glyph is 7 rows of one width
  expect(r.width).toBe(25);                         // four 5-wide digits, a 1-wide colon, 4 gaps of 1
  expect(r.big).toBe(18);                           // double size doubles the width
  expect(r.fourBar).toBe(r.C.text);
  expect(r.leftOfClock).toBeNull();                 // nothing left of the clock
  expect(r.colonOn).toEqual([r.C.text, r.C.text]); // one LED per colon dot, not a plus
  expect(r.colonGap).toBeNull();
  expect(r.colonOdd).toBe(r.C.dim);                 // it dims on odd seconds
  expect(r.city).toBe(r.C.city);                    // the B of BURSA, right-aligned under the clock
  expect(r.line).toEqual([r.C.line, r.C.line]);     // the blue line between the temperature and "feels"
  expect(r.label).toEqual([r.C.dim, null]);
  expect(r.bigTemp).toBeGreaterThan(30);            // "6°" at double size, between the sky and the line
  expect(r.skyShifted[0]).toBe(r.C.sun);          // the sky sits SKY_X LEDs in from the left edge
  expect(r.skyShifted[1]).toBeGreaterThan(60);     // "12°" still at double size beside it
  expect(r.sun).toBe(r.C.sun);
  expect(r.moon).toBe(r.C.moon);
  expect(r.moonCut).toBeNull();                     // the crescent's bite is dark
  expect(r.rain).toBeGreaterThan(0);
  expect(r.snow).toBeGreaterThan(0);
  expect(r.flakeWrapped).toBe(true);
  expect(r.sunKept).toBe(r.C.sun);
  expect(r.flakesShown).toBeGreaterThan(0);

  // the painted canvas (lit LEDs drawn in one path per colour over a pre-drawn unlit grid): the 4's crossbar is lit
  const painted = await page.evaluate(async () => {
    const { _test: { COLS, ROWS, R } } = await import('/panel/widgets/led-board.js');
    const c = document.querySelector('canvas.led-board'), p = Math.min(c.width / COLS, c.height / ROWS);
    const ox = (c.width - p * COLS) / 2, oy = (c.height - p * ROWS) / 2;
    return [...c.getContext('2d').getImageData(Math.round(ox + (R - 1 + 0.5) * p), Math.round(oy + 6.5 * p), 1, 1).data];
  });
  expect(painted[0]).toBeGreaterThan(200);
});

// The page with the board is a screen to look at: the night screen (here scheduled all day) stays off over it, and
// comes as usual on a page without it.
for (const led of [true, false]) {
  test(`the night screen ${led ? 'stays off over the LED board' : 'still comes on other pages'}`, async ({ page }) => {
    await page.clock.install({ time: new Date('2026-01-01T12:00:00Z') });
    await page.addInitScript((led) => {
      const config = JSON.stringify({
        display: { language: 'en' }, night: { enabled: true, start: '00:00', end: '23:59' }, rules: [], shortcuts: [],
        pages: [{ id: 'calm', title: 'Calm', widgets: [{ id: 'b', type: 'clock', x: 0, y: 0, w: 12, h: 6, options: { led } }] }],
      });
      localStorage.setItem('cfg', config);
      localStorage.setItem('pb-demo-config', config);
    }, led);
    await page.goto('/panel/');
    await page.clock.runFor(3000);
    await expect(page.locator('body')).toHaveClass(led ? /^(?!.*\bnight\b)/ : /\bnight\b/);
  });
}

test('a swipe up shows the dot wave, and it draws', async ({ page }) => {
  await page.addInitScript(() => {
    const config = JSON.stringify({
      display: { language: 'en' }, night: { enabled: false }, rules: [], shortcuts: [],
      pages: [{ id: 'calm', title: 'Calm', widgets: [{ id: 'b', type: 'clock', x: 0, y: 0, w: 12, h: 6, options: { led: true } }] }],
    });
    localStorage.setItem('cfg', config);
    localStorage.setItem('pb-demo-config', config);
  });
  await page.goto('/panel/');
  const track = page.locator('.scene-track');
  await expect(track).toHaveAttribute('style', /translateY\(0%\)/);
  await page.mouse.move(400, 260); await page.mouse.down(); await page.mouse.move(400, 120, { steps: 6 }); await page.mouse.up();
  await expect(track).toHaveAttribute('style', /translateY\(-100%\)/);
  await expect.poll(() => page.locator('canvas.dot-wave').evaluate((c) => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let lit = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) lit++;
    return lit;
  })).toBeGreaterThan(1000);
  // a tap steps the colours (blue → flame → purple → blue), keeps it on the phone, and stays on the scene
  const wave = page.locator('canvas.dot-wave');
  await expect(wave).toHaveAttribute('data-palette', 'blue');
  await wave.click();
  await expect(wave).toHaveAttribute('data-palette', 'flame');
  expect(await page.evaluate(() => localStorage.getItem('dw-ramp'))).toContain('flame');
  await wave.click();
  await expect(wave).toHaveAttribute('data-palette', 'purple');
  await wave.click();
  await expect(wave).toHaveAttribute('data-palette', 'blue');
  await expect(track).toHaveAttribute('style', /translateY\(-100%\)/);
  await page.mouse.move(400, 120); await page.mouse.down(); await page.mouse.move(400, 260, { steps: 6 }); await page.mouse.up();
  await expect(track).toHaveAttribute('style', /translateY\(0%\)/); // a swipe down goes back
  // two swipes up: the black digital clock, the PC link green while it is connected
  for (let i = 0; i < 2; i++) { await page.mouse.move(400, 260); await page.mouse.down(); await page.mouse.move(400, 120, { steps: 6 }); await page.mouse.up(); }
  await expect(track).toHaveAttribute('style', /translateY\(-200%\)/);
  await expect(page.locator('.digital-clock .dc-time')).toHaveText(/^\d{2}:\d{2}$/);
  await expect(page.locator('.digital-clock .dc-links > span').nth(1)).toHaveClass('on');
  await expect(page.locator('.digital-clock .dc-links > span.on .ico').last()).toHaveCSS('color', 'rgb(34, 197, 94)');
  // the top-right button steps the text colour (white, amber, …), keeps it on the phone, and leaves the scene in place
  const time = page.locator('.digital-clock .dc-time');
  await expect(time).toHaveCSS('color', 'rgb(243, 239, 232)');
  await page.locator('.digital-clock .dc-ink').click();
  await expect(time).toHaveCSS('color', 'rgb(255, 176, 0)');
  await expect(page.locator('.digital-clock .dc-date')).toHaveCSS('color', 'rgb(168, 122, 32)');
  await expect(track).toHaveAttribute('style', /translateY\(-200%\)/); // a tap, not a swipe
  await page.reload();
  await expect(time).toHaveCSS('color', 'rgb(255, 176, 0)');
});

// The flight board: flaps turn through the drum one letter at a time and settle on the flight; the clock flaps too.
test('a third swipe up shows the flight board, and its flaps settle on the flights', async ({ page }) => {
  await page.addInitScript(() => {
    const config = JSON.stringify({
      display: { language: 'en' }, night: { enabled: false }, rules: [], shortcuts: [],
      pages: [{ id: 'calm', title: 'Calm', widgets: [{ id: 'b', type: 'clock', x: 0, y: 0, w: 12, h: 6, options: { led: true } }] }],
    });
    localStorage.setItem('cfg', config);
    localStorage.setItem('pb-demo-config', config);
  });
  await page.goto('/panel/');
  for (let i = 0; i < 3; i++) { await page.mouse.move(400, 260); await page.mouse.down(); await page.mouse.move(400, 120, { steps: 6 }); await page.mouse.up(); }
  await expect(page.locator('.scene-track')).toHaveAttribute('style', /translateY\(-300%\)/);
  const r = await page.evaluate(async () => {
    const { _test: { next, flight } } = await import('/panel/widgets/flight-board.js');
    return { steps: [next(' ', 'C'), next('A', 'C'), next('.', '1'), next('Ş', 'A'), next('B', 'B')], f: flight(23 * 60 + 55) };
  });
  expect(r.steps).toEqual(['A', 'B', ' ', 'A', 'B']); // one step forward, wrapping; a letter off the drum jumps
  expect(r.f[3]).toBe('23:55');
  expect(r.f.map((s, i) => s.length <= [3, 6, 12, 5, 9][i])).toEqual([true, true, true, true, true]); // fits its column
  const rows = page.locator('.flight-board .fb-row:not(.fb-head)');
  await expect(rows).toHaveCount(9);
  await expect(page.locator('.flight-board .fb-c.go').first()).toBeVisible(); // still turning
  // settled: every row reads gate, flight, city, time, remark, and the clock the time
  await expect.poll(() => rows.evaluateAll((rs) => rs.map((r) => r.textContent)), { timeout: 12000 })
    .toEqual(Array(9).fill(expect.stringMatching(/^[A-F]\d[\d ][A-Z]{2}\d{3,4} *[A-Z ]{12}\d\d:\d\d[A-Z ]{9}$/)));
  await expect(page.locator('.flight-board .fb-c.go')).toHaveCount(0);
  await expect(page.locator('.flight-board .fb-top .fb-grp')).toHaveText(/^\d\d:\d\d$/);
});

// On air: the last scene (a swipe down from the first wraps to it), a cream sign lit from behind with red block letters
test('a swipe down shows the On air sign, lit from behind, brighter while on air', async ({ page }) => {
  await page.addInitScript(() => {
    const config = JSON.stringify({
      display: { language: 'tr' }, night: { enabled: false }, rules: [], shortcuts: [],
      pages: [{ id: 'calm', title: 'Calm', widgets: [{ id: 'b', type: 'clock', x: 0, y: 0, w: 12, h: 6, options: { led: true } }] }],
    });
    localStorage.setItem('cfg', config);
    localStorage.setItem('pb-demo-config', config);
  });
  await page.goto('/panel/');
  await page.addStyleTag({ content: '* { transition: none !important; }' });
  await page.mouse.move(400, 120); await page.mouse.down(); await page.mouse.move(400, 260, { steps: 6 }); await page.mouse.up();
  await expect(page.locator('.scene-track')).toHaveAttribute('style', /translateY\(-400%\)/);
  const scene = page.locator('.scene-onair'), sign = scene.locator('.oa-sign');
  await expect(sign).toHaveAttribute('aria-label', 'ON AIR'); // the sign's own words, not translated
  await expect(sign.locator('svg path')).toHaveCount(1); // the letters, drawn
  await expect(scene).toHaveCSS('background-image', /radial-gradient/); // cream, lit from behind
  // the demo's OBS is live, so the sign is on: brighter (when it lights is the On air widget's own logic)
  await expect(scene).toHaveClass(/\bon\b/);
  await expect(sign).toHaveCSS('color', 'rgb(210, 42, 26)');
  await expect(scene).toHaveCSS('background-image', /rgb\(255, 255, 255\)/);
  // off air: still lit from behind, a little dimmer; read at once, as the demo's next state turns it back on
  const off = await scene.evaluate((el) => { el.classList.remove('on'); return [getComputedStyle(el.querySelector('.oa-sign')).color, getComputedStyle(el).backgroundImage]; });
  expect(off[0]).toBe('rgb(196, 48, 31)');
  expect(off[1]).toContain('rgb(255, 250, 238)');
  // a tap turns the background black and back, kept on the phone, and stays on the scene
  await scene.click();
  await expect(scene).toHaveCSS('background-image', 'none');
  await expect(scene).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  expect(await page.evaluate(() => localStorage.getItem('oa-dark'))).toBe('true');
  await scene.click();
  await expect(scene).toHaveCSS('background-image', /radial-gradient/);
  expect(await page.evaluate(() => localStorage.getItem('oa-dark'))).toBe('false');
  await expect(page.locator('.scene-track')).toHaveAttribute('style', /translateY\(-400%\)/);
});
