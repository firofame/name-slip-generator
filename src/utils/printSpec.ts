/**
 * Physical print specification for a single name slip.
 *
 * 9.2 cm x 5.2 cm at 300 DPI:
 *   92 mm / 25.4 * 300 = 1086.6 px  -> 1086 px (91.95 mm)
 *   52 mm / 25.4 * 300 =  614.2 px  ->  614 px (51.99 mm)
 */
export const SLIP = {
  widthPx: 1086,
  heightPx: 614,
  dpi: 300,
  widthMm: 92,
  heightMm: 52,
} as const;

export const MM_PER_INCH = 25.4;

/** Physical size in millimetres of `px` pixels at `dpi`. */
export function pxToMm(px: number, dpi: number = SLIP.dpi): number {
  return (px / dpi) * MM_PER_INCH;
}

/** Pixels needed for `mm` millimetres at `dpi`. */
export function mmToPx(mm: number, dpi: number = SLIP.dpi): number {
  return (mm / MM_PER_INCH) * dpi;
}

/** Converts a DPI value into the pixels-per-metre unit PNG's pHYs chunk uses. */
export function dpiToPixelsPerMetre(dpi: number): number {
  return Math.round(dpi / 0.0254);
}

// ---------------------------------------------------------------------------
// A4 print sheet layout (slips tiled with cut gaps)
// ---------------------------------------------------------------------------

export const A4 = { widthMm: 210, heightMm: 297 } as const;
export const SHEET_MARGIN_MM = 10;
export const SLIP_GAP_MM = 4;

/** How many slips fit on one A4 page with the default margins and gaps. */
export function slipsPerA4Page(): { cols: number; rows: number; perPage: number } {
  const usableW = A4.widthMm - 2 * SHEET_MARGIN_MM;
  const usableH = A4.heightMm - 2 * SHEET_MARGIN_MM;
  const cols = Math.floor((usableW + SLIP_GAP_MM) / (SLIP.widthMm + SLIP_GAP_MM));
  const rows = Math.floor((usableH + SLIP_GAP_MM) / (SLIP.heightMm + SLIP_GAP_MM));
  return { cols, rows, perPage: cols * rows };
}
