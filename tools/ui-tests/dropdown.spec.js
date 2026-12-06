// Dropdowns in Settings: a <select> opens the page's own list (.dd-menu) instead of the browser's, and choosing from it
// by mouse or keyboard changes the select and fires its change event, so the code bound to the select still runs.
const { test, expect } = require('@playwright/test');

const menu = (page) => page.locator('.dd-menu');

test('the language list opens, shows the current choice and picks by mouse', async ({ page }) => {
  await page.goto('/settings/#s/layout');
  const sel = page.locator('#langSel');
  await sel.click();
  await expect(menu(page)).toBeVisible();
  await expect(menu(page).locator('[aria-selected=true]')).toHaveCount(1);
  await expect(sel).toHaveAttribute('aria-expanded', 'true');
  await menu(page).locator('[role=option]', { hasText: 'Deutsch' }).click();
  await expect(menu(page)).toHaveCount(0);
  await expect(sel).toHaveValue('de');
  await expect(page.locator('#save')).toHaveText('Speichern'); // the change handler ran: the page is in German
  await expect(sel).toBeFocused();
});

test('on "Follow system" the closed language list names the language in use, the open one still ticks "Follow system"', async ({ page }) => {
  await page.goto('/settings/#s/layout');
  const sel = page.locator('#langSel');
  await sel.selectOption('auto');
  await expect(sel.locator('option[value=auto]')).toHaveAttribute('label', 'English'); // the browser here speaks English
  await sel.click();
  await expect(menu(page).locator('[aria-selected=true]')).not.toHaveText('English');
});

test('the keyboard moves, picks and closes without choosing', async ({ page }) => {
  await page.goto('/settings/#s/layout');
  const sel = page.locator('#langSel');
  await sel.focus();
  const before = await sel.inputValue();
  await page.keyboard.press('ArrowDown');
  await expect(menu(page)).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(menu(page)).toHaveCount(0);
  await expect(sel).toHaveValue(before);
  await expect(sel).toBeFocused();

  await page.keyboard.press('Enter');
  await page.keyboard.type('tü'); // type to jump
  await expect(menu(page).locator('.active')).toHaveText('Türkçe');
  await page.keyboard.press('Enter');
  await expect(sel).toHaveValue('tr');
});

test('a click outside closes the list', async ({ page }) => {
  await page.goto('/settings/#s/layout');
  await page.locator('#langSel').click();
  await expect(menu(page)).toBeVisible();
  await page.mouse.click(5, 300);
  await expect(menu(page)).toHaveCount(0);
});
