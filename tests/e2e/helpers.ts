import { Page } from '@playwright/test';

/** Reads the DPI from a PNG pHYs chunk or JPEG JFIF header. */
export function readDpi(buf: Buffer): number | null {
  if (buf.readUInt32BE(0) === 0x89504e47) {
    let o = 8;
    while (o < buf.length) {
      const len = buf.readUInt32BE(o);
      const type = buf.toString('ascii', o + 4, o + 8);
      if (type === 'pHYs') return Math.round(buf.readUInt32BE(o + 8) * 0.0254);
      if (type === 'IEND') break;
      o += 12 + len;
    }
    return null;
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf.toString('ascii', 6, 10) === 'JFIF' && buf[13] === 1) {
    return buf.readUInt16BE(14);
  }
  return null;
}

/** Pixel size of a PNG (IHDR) or JPEG (SOF0/SOF2). */
export function imageSize(buf: Buffer): { width: number; height: number } {
  if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  let o = 2;
  while (o < buf.length) {
    const marker = buf.readUInt16BE(o);
    const len = buf.readUInt16BE(o + 2);
    if (marker === 0xffc0 || marker === 0xffc2) return { height: buf.readUInt16BE(o + 5), width: buf.readUInt16BE(o + 7) };
    o += 2 + len;
  }
  throw new Error('Unknown image format');
}

/** Returns a hash-like fingerprint of the preview canvas pixels. */
export async function canvasFingerprint(page: Page): Promise<string> {
  return page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('#slip_preview_canvas')!;
    return c.toDataURL('image/png');
  });
}

/** Builds a PNG photo in the browser and returns its bytes. */
export async function makePhoto(page: Page, w = 400, h = 500): Promise<Buffer> {
  const b64 = await page.evaluate(
    ([w, h]) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d')!;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#0ea5e9');
      g.addColorStop(1, '#f97316');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      return c.toDataURL('image/png').split(',')[1];
    },
    [w, h]
  );
  return Buffer.from(b64, 'base64');
}
