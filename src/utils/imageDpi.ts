/**
 * Browsers export canvas images without resolution metadata, so Word, Docs,
 * Photoshop and OS print dialogs assume 72/96 DPI and print the slip 3-4x too
 * large. These helpers stamp the real print DPI into the exported file.
 */
import { dpiToPixelsPerMetre } from './printSpec';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

let crcTable: Uint32Array | null = null;
function getCrcTable(): Uint32Array {
  if (crcTable) return crcTable;
  crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  return crcTable;
}

export function crc32(bytes: Uint8Array): number {
  const table = getCrcTable();
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

export function isPng(bytes: Uint8Array): boolean {
  return PNG_SIGNATURE.every((b, i) => bytes[i] === b);
}

export function isJpeg(bytes: Uint8Array): boolean {
  return bytes[0] === 0xff && bytes[1] === 0xd8;
}

function readU32(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

function writeU32(bytes: Uint8Array, offset: number, value: number) {
  bytes[offset] = (value >>> 24) & 0xff;
  bytes[offset + 1] = (value >>> 16) & 0xff;
  bytes[offset + 2] = (value >>> 8) & 0xff;
  bytes[offset + 3] = value & 0xff;
}

function chunkType(bytes: Uint8Array, offset: number): string {
  return String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
}

/** Returns a copy of the PNG with a pHYs chunk declaring `dpi` (any existing pHYs is replaced). */
export function setPngDpi(input: Uint8Array, dpi: number): Uint8Array {
  if (!isPng(input)) throw new Error('Not a PNG file');

  // Walk chunks, dropping any existing pHYs and remembering where IHDR ends.
  const kept: Uint8Array[] = [input.subarray(0, 8)];
  let offset = 8;
  let insertAfter = -1;
  while (offset + 8 <= input.length) {
    const len = readU32(input, offset);
    const type = chunkType(input, offset);
    const end = offset + 12 + len;
    if (end > input.length) throw new Error('Truncated PNG chunk');
    if (type !== 'pHYs') kept.push(input.subarray(offset, end));
    if (type === 'IHDR') insertAfter = kept.length;
    offset = end;
    if (type === 'IEND') break;
  }
  if (insertAfter < 0) throw new Error('PNG has no IHDR chunk');

  const ppm = dpiToPixelsPerMetre(dpi);
  const phys = new Uint8Array(21);
  writeU32(phys, 0, 9);
  phys.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  writeU32(phys, 8, ppm);
  writeU32(phys, 12, ppm);
  phys[16] = 1; // unit: metre
  writeU32(phys, 17, crc32(phys.subarray(4, 17)));
  kept.splice(insertAfter, 0, phys);

  const out = new Uint8Array(kept.reduce((n, c) => n + c.length, 0));
  let pos = 0;
  for (const c of kept) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

/** Reads the DPI declared by a PNG pHYs chunk, or null when absent / not in metres. */
export function readPngDpi(bytes: Uint8Array): { x: number; y: number } | null {
  if (!isPng(bytes)) return null;
  let offset = 8;
  while (offset + 8 <= bytes.length) {
    const len = readU32(bytes, offset);
    const type = chunkType(bytes, offset);
    if (type === 'pHYs' && bytes[offset + 16] === 1) {
      return {
        x: Math.round(readU32(bytes, offset + 8) * 0.0254),
        y: Math.round(readU32(bytes, offset + 12) * 0.0254),
      };
    }
    if (type === 'IEND') break;
    offset += 12 + len;
  }
  return null;
}

/** Returns a copy of the JPEG with its JFIF header declaring `dpi` (a JFIF APP0 is added if missing). */
export function setJpegDpi(input: Uint8Array, dpi: number): Uint8Array {
  if (!isJpeg(input)) throw new Error('Not a JPEG file');
  const d = Math.max(1, Math.min(65535, Math.round(dpi)));
  const hasJfif =
    input[2] === 0xff &&
    input[3] === 0xe0 &&
    String.fromCharCode(input[6], input[7], input[8], input[9]) === 'JFIF' &&
    input[10] === 0;

  if (hasJfif) {
    const out = input.slice();
    out[13] = 1; // units: dots per inch
    out[14] = d >> 8;
    out[15] = d & 0xff;
    out[16] = d >> 8;
    out[17] = d & 0xff;
    return out;
  }

  const app0 = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01,
    d >> 8, d & 0xff, d >> 8, d & 0xff, 0x00, 0x00,
  ]);
  const out = new Uint8Array(input.length + app0.length);
  out.set(input.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(input.subarray(2), 2 + app0.length);
  return out;
}

/** Reads the DPI declared by a JPEG JFIF header, or null when absent / not in inches. */
export function readJpegDpi(bytes: Uint8Array): { x: number; y: number } | null {
  if (!isJpeg(bytes) || bytes[2] !== 0xff || bytes[3] !== 0xe0 || bytes[13] !== 1) return null;
  return { x: (bytes[14] << 8) | bytes[15], y: (bytes[16] << 8) | bytes[17] };
}

/** Stamps `dpi` into a PNG or JPEG blob. Unknown formats are returned unchanged. */
export async function withPrintDpi(blob: Blob, dpi: number): Promise<Blob> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let out: Uint8Array;
  if (isPng(bytes)) out = setPngDpi(bytes, dpi);
  else if (isJpeg(bytes)) out = setJpegDpi(bytes, dpi);
  else return blob;
  return new Blob([out as BlobPart], { type: blob.type });
}
