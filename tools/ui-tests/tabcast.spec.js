const { test, expect } = require('@playwright/test');

// Tab cast: a cast that is showing keeps the night screen away (it is watched, like the LED board); once it ends, the
// night screen comes as usual, so an idle Tab cast page doesn't stay lit all night.
test('the night screen waits while a tab is cast, and comes once the cast ends', async ({ page }) => {
  test.setTimeout(90_000); // the tap that wakes the panel keeps it lit for 30 s
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/panel/style.css');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('pb-demo-tabcast', '1');
    localStorage.setItem('pb-demo-config', JSON.stringify({ night: { enabled: true, start: '00:00', end: '23:59' }, rules: [], shortcuts: [],
      pages: [{ id: 'cast', title: 'Cast', enabled: true, widgets: [{ id: 'tc', type: 'tabcast', x: 0, y: 0, w: 12, h: 6, options: { fit: 'contain' } }] }] }));
  });
  await page.goto('/panel/');
  // the night screen may come for a moment before the first picture; a tap wakes the panel and the cast holds it
  await page.mouse.click(400, 300);
  await expect(page.locator('.w-tabcast .cam-img.on')).toBeVisible();
  await page.waitForTimeout(33_000); // past the tap's 30 s wake: only the cast holds the night screen off now
  await expect(page.locator('body')).not.toHaveClass(/\bnight\b/);
  await page.evaluate(() => localStorage.setItem('pb-demo-tabcast', '0'));
  await expect(page.locator('.w-tabcast .cam-img.on')).toHaveCount(0);
  await expect(page.locator('body')).toHaveClass(/\bnight\b/, { timeout: 5_000 });
  expect(errors).toEqual([]);
});
