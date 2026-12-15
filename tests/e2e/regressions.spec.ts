import { expect, test } from '@playwright/test';
import { canvasFingerprint, makePhoto } from './helpers';

test('copies field can be cleared and retyped without a stray leading 1', async ({ page }) => {
  await page.goto('/');
  const copies = page.getByLabel(/Copies on A4/i);
  await copies.click();
  await copies.press('Backspace');
  await copies.press('5');
  await expect(copies).toHaveValue('5');
});

test('a photo still loading when the config is reset does not reappear', async ({ page }) => {
  // Hold back image load events so the reset happens while the photo is decoding.
  await page.addInitScript(() => {
    const desc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'onload')!;
    Object.defineProperty(HTMLImageElement.prototype, 'onload', {
      configurable: true,
      get() {
        return desc.get!.call(this);
      },
      set(fn) {
        desc.set!.call(this, fn && ((e: Event) => setTimeout(() => fn.call(this, e), 800)));
      },
    });
  });
  await page.goto('/');
  await expect(page.locator('#slip_preview_canvas')).toBeVisible();
  await page.waitForTimeout(300);
  const initial = await canvasFingerprint(page);
  page.on('dialog', (d) => d.accept());
  await page.getByTestId('photo_input').setInputFiles({ name: 'kid.png', mimeType: 'image/png', buffer: await makePhoto(page) });
  await expect(page.getByText('ACTIVE PHOTO')).toBeVisible();
  await page.getByRole('button', { name: /Reset Config/ }).click();
  await expect(page.getByText('ACTIVE PHOTO')).toHaveCount(0);
  await page.waitForTimeout(1500);
  expect(await canvasFingerprint(page)).toBe(initial);
});
