// On a Deck page, a swipe up goes to the next Deck page and a swipe down to the one before, round in a circle, skipping
// the pages without keys; a vertical swipe anywhere else does nothing.
const { test, expect } = require('@playwright/test');

const SHORTCUTS = [{ id: 'k', label: 'Key', icon: '🔘', color: '#6b7280', cmd: 'builtin:keys' }];
const deck = (id) => ({ id, title: id, widgets: [{ id: id + 'w', type: 'shortcuts', x: 0, y: 0, w: 12, h: 6, options: { columns: 4 } }] });

test('a vertical swipe on the keys switches between the Deck pages', async ({ page }) => {
  await page.addInitScript((config) => localStorage.setItem('pb-demo-config', config), JSON.stringify({
    night: { enabled: false }, rules: [], shortcuts: SHORTCUTS, display: { idleReturnSec: 0 },
    pages: [deck('d1'), { id: 'note', title: 'Note', widgets: [{ id: 'n', type: 'note', x: 0, y: 0, w: 12, h: 6, options: { text: 'x' } }] }, deck('d2')],
  }));
  await page.goto('/panel/');
  const active = () => page.locator('#dots i').evaluateAll((d) => d.findIndex((x) => x.classList.contains('on')));
  const swipe = (sel, dy) => page.locator(sel).first().evaluate((node, dy) => {
    const mk = (type, y) => { const e = new Event(type, { bubbles: true }); const t = { clientX: 300, clientY: y }; e.touches = type === 'touchstart' ? [t] : []; e.changedTouches = [t]; return e; };
    node.dispatchEvent(mk('touchstart', 200)); node.dispatchEvent(mk('touchend', 200 + dy));
  }, dy);
  await expect.poll(active).toBe(0);
  await swipe('[data-id="d1"] .deck-grid .key', -120); // up: the next Deck page, past the note
  await expect.poll(active).toBe(2);
  await page.waitForTimeout(400); // the slide ends
  await swipe('[data-id="d2"] .deck-grid .key', -120); // up on the last: round to the first
  await expect.poll(active).toBe(0);
  await page.waitForTimeout(400);
  await swipe('[data-id="d1"] .deck-grid .key', 120); // down: the one before, round to the last
  await expect.poll(active).toBe(2);
  await page.waitForTimeout(400);
  await page.evaluate(() => window.onAndroidKey('prev')); // the note page
  await expect.poll(active).toBe(1);
  await swipe('[data-id="note"] .w-note, [data-id="note"] .widget', -120);
  await page.waitForTimeout(400);
  expect(await active()).toBe(1);
});

test('a Deck with a chosen grid keeps its empty cells', async ({ page }) => {
  const d = deck('d1');
  d.widgets[0].options = { columns: 3, rows: 2, ids: ['', 'k', ''], own: true };
  await page.addInitScript((config) => localStorage.setItem('pb-demo-config', config), JSON.stringify({
    night: { enabled: false }, rules: [], shortcuts: SHORTCUTS, display: { idleReturnSec: 0 }, pages: [d],
  }));
  await page.goto('/panel/');
  const grid = page.locator('[data-id="d1"] .deck-grid');
  await expect(grid.locator(':scope > *')).toHaveCount(6);
  await expect(grid.locator(':scope > :nth-child(2)')).toHaveClass(/key/); // the key stays in the second cell
  await expect(grid.locator('.deck-gap')).toHaveCount(5);
});

test("a Deck key's symbol takes the key's colour, and the default grey keeps it white", async ({ page }) => {
  const keys = [{ ...SHORTCUTS[0] }, { id: 'red', label: 'Red', icon: '🔒', color: '#ef4444', cmd: 'builtin:lock' }];
  await page.addInitScript((config) => localStorage.setItem('pb-demo-config', config), JSON.stringify({
    night: { enabled: false }, rules: [], shortcuts: keys, display: { idleReturnSec: 0 }, pages: [deck('d1')],
  }));
  await page.goto('/panel/');
  const ink = (id) => page.locator(`[data-id="d1"] .key[data-id="${id}"] .k-icon`).evaluate((e) => getComputedStyle(e).color);
  await expect.poll(() => ink('red')).toBe('rgb(239, 68, 68)');
  expect(await ink('k')).toBe('rgb(255, 255, 255)');
});

test('the page dots show while the page changes, then fade', async ({ page }) => {
  await page.addInitScript((config) => localStorage.setItem('pb-demo-config', config), JSON.stringify({
    night: { enabled: false }, rules: [], shortcuts: SHORTCUTS, display: { idleReturnSec: 0 }, pages: [deck('d1'), deck('d2')],
  }));
  await page.goto('/panel/');
  const opacity = () => page.locator('#dots').evaluate((d) => getComputedStyle(d).opacity);
  await expect.poll(opacity, { timeout: 4000 }).toBe('0'); // at rest: out of sight
  await page.evaluate(() => window.onAndroidKey('next'));
  await expect.poll(opacity).toBe('1');                    // the page changes: there
  await expect.poll(opacity, { timeout: 4000 }).toBe('0'); // and gone again
});
