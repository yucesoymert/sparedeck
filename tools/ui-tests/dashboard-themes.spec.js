const { test, expect } = require('@playwright/test');

// The dashboard themes (Settings › Display › Theme) dress the cards, but the first page's scenes keep their own look:
// these checks fail when a theme loses its font or frame, or when one leaks onto the LED board page.
test.use({ viewport: { width: 780, height: 360 } });

const pages = [
  { id: 'home', title: 'Home', widgets: [
    { id: 'c', type: 'clock', x: 0, y: 0, w: 6, h: 4, options: { status: true, weather: true } },
    { id: 'm', type: 'media', x: 6, y: 0, w: 6, h: 4 },
    { id: 'g', type: 'stat', x: 0, y: 4, w: 6, h: 2, options: { metric: 'gpu' } },
    { id: 'r', type: 'gauge', x: 6, y: 4, w: 6, h: 2, options: { metric: 'cpu' } }] },
  { id: 'calm', title: 'Calm', widgets: [{ id: 'b', type: 'clock', x: 0, y: 0, w: 12, h: 6, options: { led: true } }] },
];

const looks = {
  // ring: the gauge's ring in the theme's own ink, not the metric's colour
  porcelain: { font: /Roboto/, gpuCard: 'rgb(18, 56, 230)', border: '0px', light: true, ring: 'rgb(18, 56, 230)' },
  crt: { font: /VT323/, gpuCard: 'rgba(20, 60, 18, 0.18)', border: '2px', light: false, ring: 'rgb(141, 255, 126)' },
  'crt-amber': { font: /VT323/, gpuCard: 'rgba(70, 40, 0, 0.2)', border: '2px', light: false, ring: 'rgb(255, 176, 0)' },
  mac: { font: /Jersey 10/, gpuCard: 'rgb(255, 255, 255)', border: '2px', light: true, ring: 'rgb(0, 0, 0)' },
  'mac-dark': { font: /Jersey 10/, gpuCard: 'rgb(0, 0, 0)', border: '2px', light: false, ring: 'rgb(242, 242, 242)' },
  'mac-purple': { font: /Jersey 10/, gpuCard: 'rgb(30, 18, 54)', border: '2px', light: false, ring: 'rgb(228, 214, 255)' },
};

for (const [theme, want] of Object.entries(looks)) {
  test(`the ${theme} theme dresses the dashboard and leaves the LED board page alone`, async ({ page }) => {
    await page.addInitScript(([theme, pages]) => {
      const config = JSON.stringify({ display: { language: 'en', theme, appearance: { style: 'glass' } }, night: { enabled: false }, rules: [], shortcuts: [], pages }); // glass, as on the real phone: the drawn themes must win over it
      localStorage.setItem('cfg', config);
      localStorage.setItem('pb-demo-config', config);
    }, [theme, pages]);
    await page.goto('/panel/');
    await expect(page.locator('body')).toHaveAttribute('data-theme', theme);
    const r = await page.evaluate(async () => {
      const { lightTheme } = await import('/panel/main.js');
      await document.fonts.ready;
      const css = (el, pseudo) => getComputedStyle(el, pseudo);
      const [home, calm] = document.querySelectorAll('.page');
      const gpu = home.querySelector('.w-stat.stat-gpu'), clock = home.querySelector('.w-clock'), led = calm.querySelector('.w-clock');
      return {
        light: lightTheme(), font: css(document.body).fontFamily, fontLoaded: document.fonts.check('16px ' + css(document.body).fontFamily),
        gpuCard: css(gpu).backgroundColor, ring: css(home.querySelector('.g-dial .fg')).stroke, border: css(gpu).borderTopWidth, clockPanel: css(clock).backgroundColor,
        // the LED board page: the default font, no frame or panel, no stripe or scanlines
        sceneFont: css(calm.querySelector('.scene-stack')).fontFamily, sceneScale: css(calm.querySelector('.scene-stack')).getPropertyValue('--widget-font-scale').trim(), ledBorder: css(led).borderTopWidth, ledBg: css(led).backgroundColor,
        calmBefore: css(calm, '::before').content, calmAfter: css(calm, '::after').content,
      };
    });
    expect(r.light).toBe(want.light);
    expect(r.font).toMatch(want.font);
    expect(r.fontLoaded).toBe(true);
    expect(r.gpuCard).toBe(want.gpuCard);
    expect(r.ring).toBe(want.ring);
    expect(r.border).toBe(want.border);
    expect(r.clockPanel).not.toBe('rgba(0, 0, 0, 0)'); // the clock sits in a panel like the other cards
    expect(r.sceneFont).toMatch(/^Roboto/);
    expect(r.sceneScale).toBe('1'); // the theme's bigger text (.w-clock) would push the scenes off the screen
    expect(r.ledBorder).toBe('0px');
    expect(r.ledBg).toBe('rgba(0, 0, 0, 0)');
    expect([r.calmBefore, r.calmAfter]).toEqual(['none', 'none']);
  });
}

// Settings › Theme: the theme picked on the phone wins over the computer's, stays after a reload, and "Computer" goes back
// to the computer's; each swatch is drawn in its own theme's colours
test('the phone picks its own theme under Settings', async ({ page }) => {
  await page.addInitScript((pages) => {
    const config = JSON.stringify({ display: { language: 'en', theme: 'midnight' }, night: { enabled: false }, rules: [], shortcuts: [], pages });
    localStorage.setItem('cfg', config);
    localStorage.setItem('pb-demo-config', config);
  }, pages);
  await page.goto('/panel/');
  const body = page.locator('body'), themes = page.locator('#ovThemes'), picked = themes.locator('.on .ov-sw-name');
  await expect(body).toHaveAttribute('data-theme', 'midnight');
  await page.keyboard.press('o');
  await expect(page.locator('#overview h2')).toHaveText('Settings');
  await expect(picked).toHaveText('Computer');
  await expect(themes.locator('.on .ov-mini')).toHaveAttribute('data-t', 'midnight'); // "Computer" shows the computer's theme
  await expect(themes.getByRole('button', { name: 'Green CRT' }).locator('.ov-mini i')).toHaveCSS('color', 'rgb(141, 255, 126)');
  await themes.getByRole('button', { name: 'Green CRT' }).click();
  await expect(body).toHaveAttribute('data-theme', 'crt');
  await expect(picked).toHaveText('Green CRT');
  await page.reload();
  await expect(body).toHaveAttribute('data-theme', 'crt');
  await page.keyboard.press('o');
  await themes.getByRole('button', { name: 'Computer' }).click();
  await expect(body).toHaveAttribute('data-theme', 'midnight');
  await page.locator('#ovClose').click();
  await expect(page.locator('#overview')).toBeHidden();
});
