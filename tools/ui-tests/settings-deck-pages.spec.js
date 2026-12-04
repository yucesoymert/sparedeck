// Settings › Deck: "New page" adds an empty Deck page and shows it; a key added there belongs to that page only, and
// the Deck pages that showed every key keep the keys they had. A Deck page takes a new icon and name; the tabs keep
// their widths when another one is chosen.
const { test, expect } = require('@playwright/test');

test('a new Deck page starts empty and keeps its own keys', async ({ page }) => {
  await page.goto('/settings/#shortcuts');
  await page.waitForFunction(() => document.querySelectorAll('#deck .key:not(.add)').length > 0);
  const keys = page.locator('#deck .key:not(.add)'), tabs = page.locator('#deckTabs .seg button');
  const before = await keys.count(), tabCount = await tabs.count();

  await page.locator('#deckTabs .btn').click();
  await expect(tabs).toHaveCount(tabCount + 1);
  await expect(tabs.last()).toHaveClass(/on/);
  await expect(keys).toHaveCount(0);

  // the grid comes first: 4 × 3 gives twelve empty cells, and a key goes into the cell it was added in
  await expect(page.locator('#deck .key.add')).toHaveCount(0);
  await page.locator('.grid-pick button', { hasText: '4 × 3' }).click();
  await expect(page.locator('#deck .key.add')).toHaveCount(12);
  await page.locator('#deck .key.add').nth(5).click();
  await expect(keys).toHaveCount(1);
  await expect(page.locator('#deck > .key').nth(5)).toHaveClass(/sel/);

  await tabs.first().click();
  await expect(keys).toHaveCount(before); // the new key is not on the first Deck page

  const deckOpts = await page.evaluate(() => cfg.pages.filter((p) => p.widgets.length === 1 && p.widgets[0].type === 'shortcuts').map((p) => p.widgets[0].options));
  const last = deckOpts.at(-1);
  expect(last.own).toBe(true);
  expect([last.columns, last.rows]).toEqual([4, 3]);
  expect(last.ids.filter(Boolean)).toHaveLength(1);
  expect(last.ids.indexOf(last.ids.find(Boolean))).toBe(5);
  expect(deckOpts[0].ids).not.toContain(last.ids[5]);

  // a page with a few keys among other widgets (the demo's Dashboard) is not a Deck page: the new one is "Deck 2"
  await expect(tabs.last()).toHaveText(/Deck 2$/);
  const widths = () => tabs.evaluateAll((b) => b.map((x) => x.getBoundingClientRect().width));
  const w0 = await widths();
  await tabs.last().click();
  expect(await widths()).toEqual(w0);

  await page.locator('#deckHead input').fill('Oyun');
  await page.locator('#deckHead .deck-ico').click();
  await page.locator('#deckHead .emojis button[aria-label="🎮"]').click();
  await expect(page.locator('#deckHead .emojis')).toBeHidden();
  const p = await page.evaluate(() => cfg.pages.at(-1));
  expect([p.title, p.icon]).toEqual(['Oyun', '🎮']);
  await expect(tabs.last()).toHaveText(/Oyun$/);

  // the selected key carries its own Test and Delete; Delete page takes the Deck page away
  await expect(page.locator('#deck .key.sel .k-act')).toHaveCount(2);
  page.once('dialog', (d) => d.accept());
  await page.locator('#deckHead .btn.danger').click();
  await expect(tabs).toHaveCount(tabCount);
  expect(await page.evaluate(() => cfg.pages.some((p) => p.title === 'Oyun'))).toBe(false);
});

// A right-click on a key: an icon, a colour, a picture of its own (a GIF too) and back to the default white symbol
test("a key's right-click menu sets its icon, colour and picture, and resets them", async ({ page }) => {
  await page.goto('/settings/#shortcuts');
  await page.waitForFunction(() => document.querySelectorAll('#deck .key:not(.add)').length > 1);
  const key = () => page.locator('#deck .key:not(.add)').nth(1);
  const menu = page.locator('#keyMenu');
  const opts = () => page.evaluate(() => { const s = cfg.shortcuts[selKey]; return { icon: s.icon, color: s.color }; });

  await key().click({ button: 'right' });
  await menu.locator('.emojis button[data-emoji="🚀"]').click();
  await expect(menu).toHaveCount(0);
  await key().click({ button: 'right' });
  await menu.locator('.swatches button[title="#ef4444"]').click();
  expect(await opts()).toEqual({ icon: '🚀', color: '#ef4444' });

  const gif = Buffer.from('R0lGODlhAQABAIAAAP8AAAAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==', 'base64');
  await key().click({ button: 'right' });
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), menu.locator('.km-item').first().click()]);
  await chooser.setFiles({ name: 'key.gif', mimeType: 'image/gif', buffer: gif });
  await expect(key().locator('.ki img')).toBeVisible();

  await key().click({ button: 'right' });
  await menu.locator('.km-item').last().click();
  await expect(key().locator('.ki img')).toHaveCount(0);
  expect((await opts()).color).toBe('#6b7280'); // the default: a white symbol
});

// The grid changes only when one is picked: a key added in the last free cell does not add a row
test('adding a key keeps the grid as it is', async ({ page }) => {
  await page.goto('/settings/#shortcuts');
  await page.waitForFunction(() => document.querySelectorAll('#deck .key').length > 0);
  const rows = () => page.evaluate(() => getComputedStyle(document.getElementById('deck')).gridTemplateRows.split(' ').length);
  const before = await rows();
  while (await page.locator('#deck .key.add').count()) await page.locator('#deck .key.add').first().click();
  expect(await rows()).toBe(before);
  await expect(page.locator('#deck .key.add')).toHaveCount(0); // full: a bigger grid is picked by hand
});
