import { expect, test } from '@playwright/test';

const CSS_PX_PER_MM = 96 / 25.4;
const SLIP_W = 92 * CSS_PX_PER_MM; // 347.7 px
const SLIP_H = 52 * CSS_PX_PER_MM; // 196.5 px

test.beforeEach(async ({ page }) => {
  // Replace the blocking native dialog with a counter
  await page.addInitScript(() => {
    (window as unknown as { __printCalls: number }).__printCalls = 0;
    window.print = () => {
      (window as unknown as { __printCalls: number }).__printCalls++;
    };
  });
  await page.goto('/');
  await page.getByLabel('Student Name').fill('Zara Thomas');
});

async function preparePrint(page: import('@playwright/test').Page, copies: number) {
  await page.getByLabel(/Copies on A4/i).fill(String(copies));
  await page.locator('#print_slips').click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __printCalls: number }).__printCalls)).toBe(1);
  await page.emulateMedia({ media: 'print' });
}

test('print sheet is hidden on screen', async ({ page }) => {
  await page.locator('#print_slips').click();
  await expect(page.locator('#print_sheet')).toBeHidden();
  await expect(page.locator('#studio_workspace_main')).toBeVisible();
});

test('print preview shows only slips at exactly 92 x 52 mm', async ({ page }, testInfo) => {
  await preparePrint(page, 3);
  await expect(page.locator('#studio_workspace_main')).toBeHidden();
  const slips = page.locator('.print-slip');
  await expect(slips).toHaveCount(3);
  for (const box of await Promise.all((await slips.all()).map((s) => s.boundingBox()))) {
    expect(box!.width).toBeCloseTo(SLIP_W, 0);
    expect(box!.height).toBeCloseTo(SLIP_H, 0);
  }
  // Slips are decoded images, not broken placeholders
  const natural = await slips.first().evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]);
  expect(natural).toEqual([1086, 614]);

  const shot = await page.screenshot({ fullPage: true });
  await testInfo.attach('print-preview', { body: shot, contentType: 'image/png' });
});

test('"Fill a sheet" prints 10 slips on one A4 page; 12 copies need 2 pages', async ({ page }, testInfo) => {
  await page.getByRole('button', { name: /Fill a sheet/ }).click();
  await expect(page.getByLabel(/Copies on A4/i)).toHaveValue('10');

  await preparePrint(page, 12);
  await expect(page.locator('.print-page')).toHaveCount(2);
  await expect(page.locator('.print-page').first().locator('.print-slip')).toHaveCount(10);

  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  await testInfo.attach('print.pdf', { body: pdf, contentType: 'application/pdf' });
  const text = pdf.toString('latin1');
  const pageCount = (text.match(/\/Type\s*\/Page[^s]/g) || []).length;
  expect(pageCount).toBe(2);
  // A4 = 210 x 297 mm = 595.28 x 841.89 pt; Chromium snaps to whole CSS px, so allow ~0.5 mm
  const box = /\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/.exec(text);
  const mm = (pt: number) => (pt / 72) * 25.4;
  expect(Math.abs(mm(Number(box![1])) - 210)).toBeLessThan(0.6);
  expect(Math.abs(mm(Number(box![2])) - 297)).toBeLessThan(0.6);
});

test('every slip on a full sheet fits inside the printable area', async ({ page }) => {
  await preparePrint(page, 10);
  // A4 width minus 2 x 10 mm margins, in CSS px
  const usableW = (210 - 20) * CSS_PX_PER_MM;
  const boxes = await Promise.all((await page.locator('.print-slip').all()).map((s) => s.boundingBox()));
  const right = Math.max(...boxes.map((b) => b!.x + b!.width));
  const left = Math.min(...boxes.map((b) => b!.x));
  expect(right - left).toBeLessThanOrEqual(usableW + 1);
});
