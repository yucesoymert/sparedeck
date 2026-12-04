const { test, expect } = require('@playwright/test');

const pixelPage = (options = {}) => ({
  night: { enabled: false },
  pages: [{ id: 'p', title: 'Pixel', enabled: true, widgets: [{ id: 'px', type: 'pixel', x: 0, y: 0, w: 12, h: 6, options: { shuffle: false, ...options } }] }],
});

test('a Pixel art page is a black screen filled by the picture, its small pixels kept square', async ({ page }) => {
  await page.goto('/panel/style.css');
  await page.evaluate((c) => localStorage.setItem('pb-demo-config', JSON.stringify(c)), pixelPage());
  await page.goto('/panel/');
  const img = page.locator('.w-pixel .pf-img.on[src]');
  await expect(img).toHaveCount(1);
  // the demo's 32 × 32 art, filling a wide screen (a GIF is an <img> like any picture, so the browser plays it)
  expect(await img.evaluate((el) => ({ fit: getComputedStyle(el).objectFit, sharp: getComputedStyle(el).imageRendering,
    visible: getComputedStyle(el).visibility, page: getComputedStyle(el.closest('.page')).backgroundColor })))
    .toEqual({ fit: 'cover', sharp: 'pixelated', visible: 'visible', page: 'rgb(0, 0, 0)' });
});

test('Fit › Show the whole photo keeps the whole Pixel art picture on a screen of another shape', async ({ page }) => {
  await page.goto('/panel/style.css');
  await page.evaluate((c) => localStorage.setItem('pb-demo-config', JSON.stringify(c)), pixelPage({ fit: 'contain' }));
  await page.goto('/panel/');
  await expect(page.locator('.w-pixel .pf-img.on[src]')).toHaveCSS('object-fit', 'contain');
});

test('the Pixel art folder can be chosen in the widget: the tiles show it before saving, and Settings has it too', async ({ page }) => {
  await page.goto('/panel/style.css');
  await page.evaluate(() => localStorage.setItem('pb-demo-config', JSON.stringify({
    pages: [{ id: 'p', title: 'Pixel', enabled: true, widgets: [{ id: 'px', type: 'pixel', x: 0, y: 0, w: 12, h: 6, options: {} }] }],
  })));
  await page.goto('/settings/#pages');
  await page.evaluate(() => {
    const original = window.fetch;
    window.listed = [];
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input.url;
      if (url.includes('/api/settings/pixel-files')) window.listed.push(new URL(url, location.href).searchParams.get('folder'));
      return original(input, init);
    };
  });
  await page.locator('#canvas .wb').first().click();
  await page.locator('#inspector [data-pick="pixel.folder"]').click();
  await expect(page.locator('#inspector .pick input')).toHaveValue('/Users/you/Pictures/Pixel');
  await expect.poll(() => page.evaluate(() => window.listed.at(-1))).toBe('/Users/you/Pictures/Pixel');
  await expect(page.locator('input[data-bind="pixel.folder"]')).toHaveValue('/Users/you/Pictures/Pixel');
  await expect(page.locator('#save')).toBeEnabled();
});

test('the live preview shows the Pixel art folder chosen in the widget before it is saved', async ({ page }) => {
  await page.goto('/panel/style.css');
  await page.evaluate(() => localStorage.setItem('pb-demo-config', JSON.stringify({
    pages: [{ id: 'p', title: 'Pixel', enabled: true, widgets: [{ id: 'px', type: 'pixel', x: 0, y: 0, w: 12, h: 6, options: {} }] }],
  })));
  await page.goto('/settings/#pages');
  await page.locator('#canvas .wb').first().click();
  await page.locator('#stageSeg [data-v="live"]').click();
  const preview = page.frame({ url: /preview=1/ });
  await expect.poll(() => preview.locator('.w-pixel .pf-img.on[src]').count()).toBe(1);
  // the preview answers from the demo's own fetch: note the folders it asks for from here on
  await preview.evaluate(() => {
    const original = window.fetch;
    window.asked = [];
    window.fetch = (input, init) => {
      const url = new URL(typeof input === 'string' ? input : input.url, location.href);
      if (url.pathname.includes('/api/pixel')) window.asked.push(`${url.pathname.replace(/.*\/api/, '')} ${url.searchParams.get('folder')}`);
      return original(input, init);
    };
  });
  await page.locator('#inspector [data-pick="pixel.folder"]').click();
  await expect.poll(() => preview.evaluate(() => window.asked)).toEqual(expect.arrayContaining(['/pixel /Users/you/Pictures/Pixel',
    expect.stringMatching(/^\/pixel\/\S+ \/Users\/you\/Pictures\/Pixel$/)]));
});

test('Choose… beside the Pixel art folder fills in the path the folder dialog returns, ready to save', async ({ page }) => {
  await page.goto('/settings/#s/data/pixel');
  const field = page.locator('input[data-bind="pixel.folder"]');
  await expect(field).toBeVisible();
  await page.locator('[data-pick="pixel.folder"]').click();
  await expect(field).toHaveValue('/Users/you/Pictures/Pixel');
  await expect(page.locator('#save')).toBeEnabled();
});

test('a Pixel art widget with one Image chosen keeps that picture up and never fetches it again', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T12:00:00Z') });
  await page.goto('/panel/style.css');
  await page.evaluate(() => localStorage.setItem('pb-demo-config', JSON.stringify({
    night: { enabled: false },
    pages: [{ id: 'p', title: 'Pixel', enabled: true, widgets: [
      { id: 'px', type: 'pixel', x: 0, y: 0, w: 12, h: 6, options: { file: 'dusk.png', interval: 5 } },
    ] }],
  })));
  await page.goto('/panel/');
  await expect(page.locator('.w-pixel .pf-img.on[src]')).toHaveCount(1);
  // the demo answers in a fetch of its own: count the pictures asked for from here on. Without ?file= the demo would
  // list both pictures and the slideshow would ask for the next one every 5 seconds.
  await page.evaluate(() => {
    const original = window.fetch;
    window.pixelFetches = 0;
    window.fetch = (input, init) => {
      if (/\/api\/pixel\//.test(typeof input === 'string' ? input : input.url)) window.pixelFetches++;
      return original(input, init);
    };
  });
  await page.clock.fastForward(60_000); // twelve intervals
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.pixelFetches)).toBe(0);
  await expect(page.locator('.w-pixel .pf-img.on[src]')).toHaveCount(1);
});

test('the Image choice shows the pictures of the Pixel art folder as tiles, every picture in turn first', async ({ page }) => {
  await page.goto('/panel/style.css');
  await page.evaluate(() => localStorage.setItem('pb-demo-config', JSON.stringify({
    pages: [{ id: 'p', title: 'Pixel', enabled: true, widgets: [{ id: 'px', type: 'pixel', x: 0, y: 0, w: 12, h: 6, options: {} }] }],
  })));
  await page.goto('/settings/#pages');
  await page.locator('#canvas .wb').first().click();
  const tiles = page.locator('#inspector .px-tile');
  await expect(tiles).toHaveText(['▶▶All, one after another', 'night.png', 'dusk.png']);
  await expect(tiles.first()).toHaveAttribute('aria-selected', 'true');
  // each file is shown, not just named: its tile holds the picture once it is in view
  await tiles.nth(2).scrollIntoViewIfNeeded();
  await expect.poll(() => tiles.nth(2).locator('img').evaluate((img) => img.naturalWidth)).toBe(32);
  await tiles.nth(2).click();
  await expect(tiles.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(tiles.first()).toHaveAttribute('aria-selected', 'false');
  await expect(page.locator('#save')).toBeEnabled();
});
