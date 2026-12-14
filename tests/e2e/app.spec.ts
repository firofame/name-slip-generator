import { expect, test } from '@playwright/test';
import { canvasFingerprint, imageSize, makePhoto, readDpi } from './helpers';

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  (page as unknown as { __errors: string[] }).__errors = errors;
  await page.goto('/');
  await expect(page.locator('#slip_preview_canvas')).toBeVisible();
});

test.afterEach(async ({ page }) => {
  expect((page as unknown as { __errors: string[] }).__errors).toEqual([]);
});

test('preview canvas renders at exactly 1086 x 614', async ({ page }) => {
  const size = await page.locator('#slip_preview_canvas').evaluate((c: HTMLCanvasElement) => [c.width, c.height]);
  expect(size).toEqual([1086, 614]);
});

test('editing fields re-renders the slip and cleared fields stay blank', async ({ page }) => {
  const name = page.getByLabel('Student Name');
  const before = await canvasFingerprint(page);
  await name.fill('Zara Thomas');
  await expect.poll(() => canvasFingerprint(page)).not.toBe(before);

  // Clearing the name must not silently print the sample name "Arvind Kumar"
  await name.fill('');
  const blank = await canvasFingerprint(page);
  await name.fill('Arvind Kumar');
  await expect.poll(() => canvasFingerprint(page)).not.toBe(blank);
});

test('PNG download is 1086 x 614 and tagged 300 DPI', async ({ page }) => {
  await page.getByLabel('Student Name').fill('Zara Thomas');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#export_high_res_image').click()]);
  expect(download.suggestedFilename()).toBe('zara_thomas_book-label_1086x614.png');
  const buf = await (await import('node:fs/promises')).readFile((await download.path())!);
  expect(imageSize(buf)).toEqual({ width: 1086, height: 614 });
  expect(readDpi(buf)).toBe(300);
  await expect(page.getByRole('status')).toContainText('300 DPI');
});

test('JPEG download is 1086 x 614 and tagged 300 DPI', async ({ page }) => {
  await page.getByLabel('JPEG (Smaller File)').check();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#export_high_res_image').click()]);
  expect(download.suggestedFilename()).toMatch(/\.jpg$/);
  const buf = await (await import('node:fs/promises')).readFile((await download.path())!);
  expect(imageSize(buf)).toEqual({ width: 1086, height: 614 });
  expect(readDpi(buf)).toBe(300);
});

test('photo upload works and bad files show an error', async ({ page }) => {
  const input = page.getByTestId('photo_input');
  await input.setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') });
  await expect(page.getByRole('alert')).toContainText('PNG, JPG or WEBP');

  const before = await canvasFingerprint(page);
  await input.setInputFiles({ name: 'kid.png', mimeType: 'image/png', buffer: await makePhoto(page) });
  await expect(page.getByText('ACTIVE PHOTO')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect.poll(() => canvasFingerprint(page)).not.toBe(before);
  await expect(page.getByLabel('Photo zoom')).toBeVisible();
});

test('design panel switches style, card type and theme', async ({ page }) => {
  const before = await canvasFingerprint(page);
  await page.getByRole('radio', { name: 'Professional' }).click();
  await expect.poll(() => canvasFingerprint(page)).not.toBe(before);
  const pro = await canvasFingerprint(page);
  await page.getByRole('radio', { name: 'ID card' }).click();
  await expect.poll(() => canvasFingerprint(page)).not.toBe(pro);
  const id = await canvasFingerprint(page);
  await page.getByRole('button', { name: 'Warm Sunset' }).click();
  await expect.poll(() => canvasFingerprint(page)).not.toBe(id);
});

test('screenshot: long text is shrunk to fit', async ({ page }, testInfo) => {
  await page.getByLabel('Student Name').fill('Alexandria Konstantinopoulou-Smith');
  await page.getByLabel('School Name').fill('St. Mary\'s International Higher Secondary School');
  await page.getByLabel(/Subject/).fill('Environmental Science & Geography');
  const shot = await page.locator('#slip_preview_canvas').screenshot();
  await testInfo.attach('long-text-preview', { body: shot, contentType: 'image/png' });
});
