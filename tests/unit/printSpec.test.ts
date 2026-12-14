import { describe, expect, it } from 'vitest';
import { SLIP, dpiToPixelsPerMetre, mmToPx, pxToMm, slipsPerA4Page, A4, SHEET_MARGIN_MM, SLIP_GAP_MM } from '../../src/utils/printSpec';

describe('print spec', () => {
  it('pixel size maps to 9.2 x 5.2 cm at 300 DPI within 0.1 mm', () => {
    expect(Math.abs(pxToMm(SLIP.widthPx) - SLIP.widthMm)).toBeLessThan(0.1);
    expect(Math.abs(pxToMm(SLIP.heightPx) - SLIP.heightMm)).toBeLessThan(0.1);
  });

  it('pixel size never exceeds the physical slip (floor, not round-up)', () => {
    expect(SLIP.widthPx).toBe(Math.floor(mmToPx(SLIP.widthMm)));
    expect(SLIP.heightPx).toBe(Math.floor(mmToPx(SLIP.heightMm)));
  });

  it('aspect ratio matches the physical slip within 0.1%', () => {
    const px = SLIP.widthPx / SLIP.heightPx;
    const mm = SLIP.widthMm / SLIP.heightMm;
    expect(Math.abs(px - mm) / mm).toBeLessThan(0.001);
  });

  it('converts 300 DPI to 11811 px/m for PNG pHYs', () => {
    expect(dpiToPixelsPerMetre(300)).toBe(11811);
  });

  it('fits 2 x 5 slips on A4 and the grid stays inside the margins', () => {
    const { cols, rows, perPage } = slipsPerA4Page();
    expect({ cols, rows, perPage }).toEqual({ cols: 2, rows: 5, perPage: 10 });
    expect(cols * SLIP.widthMm + (cols - 1) * SLIP_GAP_MM).toBeLessThanOrEqual(A4.widthMm - 2 * SHEET_MARGIN_MM);
    expect(rows * SLIP.heightMm + (rows - 1) * SLIP_GAP_MM).toBeLessThanOrEqual(A4.heightMm - 2 * SHEET_MARGIN_MM);
  });
});
