// Now playing, Style: Car screen: the playing app's icon on the left, a car's player on the right, the same in every theme.
const { test, expect } = require('@playwright/test');

async function open(page, media, { os = 'windows', options = {} } = {}) {
  await page.addInitScript((v) => { window.__demoOs = v; }, os);
  await page.setViewportSize({ width: 851, height: 393 }); // a Redmi Note 9 on its side
  await page.goto('/panel/style.css');
  await page.evaluate((options) => localStorage.setItem('pb-demo-config', JSON.stringify({ rules: [], night: { enabled: false }, display: { theme: 'crt-amber' },
    pages: [{ id: 'car', title: 'Car', enabled: true, widgets: [{ id: 'm', type: 'media', x: 0, y: 0, w: 12, h: 6, options: { style: 'car', ...options } }] }] })), options);
  await page.goto('/panel/');
  await expect(page.locator('.w-media.car')).toBeVisible();
  if (media) await show(page, media);
}
const show = (page, media) => page.evaluate(async (m) => {
  window.onAppPause(true); // the demo's own once-a-second state would replace the song
  const main = await import(new URL('main.js', location.href).href);
  main.setMediaState({ title: 'Song', artist: 'Artist', album: 'Album', durMs: 200000, posMs: 60000, playing: false, canSeek: true, artId: 1, ...m });
}, media);

test('the song, artist and album on lines of their own, the time left, and the playing app on the left', async ({ page }) => {
  await open(page);
  const car = page.locator('.w-media.car');
  await expect(car.locator('.car-app')).toHaveAttribute('aria-label', 'Spotify');
  await expect(car.locator('.m-dur')).toHaveText(/^−\d+:\d\d$/);
  await expect(car.locator('.m-artist')).not.toContainText('·');
  await expect(car.locator('.m-album')).not.toBeEmpty();
  await expect(car.locator('.car-time')).toHaveText(/\d/);
  await expect(car.locator('.car-bg.on')).toHaveCount(1);
});

test('it looks the same in the CRT theme: no frame, no stripe, the cover in its own colours', async ({ page }) => {
  await open(page);
  const look = await page.locator('.w-media.car').evaluate((el) => ({
    border: getComputedStyle(el).borderTopWidth, art: getComputedStyle(el.querySelector('.art')).filter,
    button: getComputedStyle(el.querySelector('.play')).backgroundColor, stripe: getComputedStyle(el.closest('.page'), '::before').display }));
  expect(look).toEqual({ border: '0px', art: 'none', button: 'rgba(0, 0, 0, 0)', stripe: 'none' });
});

test('nothing overlaps or leaves the screen, also with a long title', async ({ page }) => {
  await open(page);
  const bad = await page.locator('.w-media.car').evaluate((el) => {
    el.querySelector('.m-title').textContent = 'A very long title that does not fit on the line '.repeat(3);
    const box = el.getBoundingClientRect();
    const parts = ['.car-dock', '.m-text', '.m-controls', '.art-wrap', '.m-progress'].map((s) => [s, el.querySelector(s).getBoundingClientRect()]);
    const out = parts.filter(([, r]) => r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1).map(([s]) => s);
    for (const [a, x] of parts) for (const [b, y] of parts) if (a < b && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) out.push(a + b);
    return out;
  });
  expect(bad).toEqual([]);
});

test('the buttons drive the player and the square opens all pages', async ({ page }) => {
  await open(page);
  const car = page.locator('.w-media.car'), before = await car.locator('.m-title').textContent();
  await car.locator('[data-media="next"]').click();
  await expect(car.locator('.m-title')).not.toHaveText(before);
  await car.locator('.car-home').click();
  await expect(page.locator('#overview')).toBeVisible();
});

test('the icon follows the app that plays; an app without a drawn one shows its own', async ({ page }) => {
  await open(page, { app: 'YouTube Music' });
  const tile = page.locator('.car-app');
  await expect(tile).toHaveAttribute('aria-label', 'YouTube Music');
  await expect(tile.locator('svg circle')).toHaveCount(2);
  await show(page, { app: 'Music' });
  await expect(tile).toHaveAttribute('aria-label', 'Apple Music');
  await show(page, { app: 'Zoom' });
  await expect(tile.locator('img')).toBeVisible();
});

test('on a Mac both music apps are on the left: a tap plays the other one, and it becomes the lit one', async ({ page }) => {
  await open(page, null, { os: 'macos' });
  const app = (name) => page.locator(`.car-app[data-app="${name}"]`);
  await expect(page.locator('.car-app')).toHaveCount(2);
  await expect(app('Spotify')).toHaveAttribute('aria-pressed', 'true');
  await app('Music').click();
  await expect(app('Music')).toHaveAttribute('aria-pressed', 'true');
  await expect(app('Spotify')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.w-media .m-app-name')).toHaveText('Music', { useInnerText: false });
});

test('a playlist opens its songs; a tap on a song plays it and goes back to the player, and Play all plays the list', async ({ page }) => {
  await open(page, null, { os: 'macos' });
  const before = await page.locator('.m-title').textContent();
  await page.locator('.car-lists-btn').click();
  await expect(page.locator('.car-lists-h b')).toHaveText('Spotify');
  await expect(page.locator('.car-row')).toHaveCount(5);
  await page.locator('.car-row', { hasText: 'Night run' }).click();
  await expect(page.locator('.car-lists-h b')).toHaveText('Night run');
  await expect(page.locator('.m-title')).toHaveText(before); // opening a list plays nothing
  const song = page.locator('.car-song').nth(2), title = await song.locator('span').textContent();
  await song.click();
  await expect(page.locator('.car-lists')).toBeHidden();
  await expect(page.locator('.m-title')).toHaveText(title);
  await page.locator('.car-lists-btn').click();
  await page.locator('.car-row').first().click();
  await page.locator('.car-lists-h .car-back').first().click(); // back to the lists, not to the player
  await expect(page.locator('.car-lists-h b')).toHaveText('Spotify');
  await page.locator('.car-row').first().click();
  await page.locator('.car-all').click();
  await expect(page.locator('.car-lists')).toBeHidden();
  await expect(page.locator('.m-title')).not.toHaveText(title);
});

test('an app turned off in the settings leaves the strip, and other systems show only the app that plays', async ({ page }) => {
  await open(page, null, { os: 'macos', options: { appleMusic: false } });
  await expect(page.locator('.car-app')).toHaveCount(1);
  await open(page);
  await expect(page.locator('.car-app')).toHaveCount(1);
});
