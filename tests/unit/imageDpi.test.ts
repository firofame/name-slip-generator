import { describe, expect, it } from 'vitest';
import { deflateSync } from 'node:zlib';
import { crc32, readJpegDpi, readPngDpi, setJpegDpi, setPngDpi, withPrintDpi } from '../../src/utils/imageDpi';

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  out.set(Buffer.from(type, 'ascii'), 4);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

/** Minimal valid 1x1 RGBA PNG, optionally with an existing pHYs chunk. */
function tinyPng(existingPhysPpm?: number): Uint8Array {
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, 1);
  dv.setUint32(4, 1);
  ihdr.set([8, 6, 0, 0, 0], 8);
  const parts = [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr)];
  if (existingPhysPpm) {
    const p = new Uint8Array(9);
    new DataView(p.buffer).setUint32(0, existingPhysPpm);
    new DataView(p.buffer).setUint32(4, existingPhysPpm);
    p[8] = 1;
    parts.push(chunk('pHYs', p));
  }
  parts.push(chunk('IDAT', new Uint8Array(deflateSync(Buffer.from([0, 255, 0, 0, 255])))));
  parts.push(chunk('IEND', new Uint8Array()));
  return new Uint8Array(Buffer.concat(parts));
}

function chunkTypes(png: Uint8Array): string[] {
  const types: string[] = [];
  let o = 8;
  while (o < png.length) {
    const len = new DataView(png.buffer, png.byteOffset).getUint32(o);
    types.push(Buffer.from(png.subarray(o + 4, o + 8)).toString('ascii'));
    o += 12 + len;
  }
  return types;
}

describe('crc32', () => {
  it('matches the standard check value', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });
});

describe('setPngDpi', () => {
  it('inserts a valid pHYs chunk right after IHDR', () => {
    const out = setPngDpi(tinyPng(), 300);
    expect(chunkTypes(out)).toEqual(['IHDR', 'pHYs', 'IDAT', 'IEND']);
    expect(readPngDpi(out)).toEqual({ x: 300, y: 300 });
    // CRC of the inserted chunk is correct
    const o = 8 + 25;
    const stored = new DataView(out.buffer, out.byteOffset).getUint32(o + 17);
    expect(stored).toBe(crc32(out.subarray(o + 4, o + 17)));
  });

  it('replaces an existing pHYs chunk instead of duplicating it', () => {
    const out = setPngDpi(tinyPng(2835 /* 72 DPI */), 300);
    expect(chunkTypes(out).filter((t) => t === 'pHYs')).toHaveLength(1);
    expect(readPngDpi(out)).toEqual({ x: 300, y: 300 });
  });

  it('rejects non-PNG input', () => {
    expect(() => setPngDpi(new Uint8Array([1, 2, 3]), 300)).toThrow();
  });
});

describe('setJpegDpi', () => {
  const jfif = new Uint8Array([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
    0xff, 0xd9,
  ]);

  it('patches the JFIF density to DPI', () => {
    const out = setJpegDpi(jfif, 300);
    expect(out.length).toBe(jfif.length);
    expect(readJpegDpi(out)).toEqual({ x: 300, y: 300 });
    expect(readJpegDpi(jfif)).toBeNull(); // original untouched (units = aspect ratio)
  });

  it('inserts a JFIF header when missing', () => {
    const bare = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 0x00, 0x02, 0xff, 0xd9]);
    const out = setJpegDpi(bare, 300);
    expect(out.length).toBe(bare.length + 18);
    expect(readJpegDpi(out)).toEqual({ x: 300, y: 300 });
    expect(Array.from(out.subarray(20))).toEqual(Array.from(bare.subarray(2)));
  });
});

describe('withPrintDpi', () => {
  it('tags PNG blobs and passes unknown formats through', async () => {
    const png = await withPrintDpi(new Blob([tinyPng() as BlobPart], { type: 'image/png' }), 300);
    expect(png.type).toBe('image/png');
    expect(readPngDpi(new Uint8Array(await png.arrayBuffer()))).toEqual({ x: 300, y: 300 });
    const other = new Blob(['hello'], { type: 'text/plain' });
    expect(await withPrintDpi(other, 300)).toBe(other);
  });
});
