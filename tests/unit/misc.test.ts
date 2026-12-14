import { describe, expect, it } from 'vitest';
import { buildExportFileName } from '../../src/utils/fileName';
import { validatePhotoFile, MAX_PHOTO_BYTES } from '../../src/utils/photoFile';
import { formatClassSection } from '../../src/utils/canvasExporter';

describe('buildExportFileName', () => {
  it('slugifies names and includes the pixel size', () => {
    expect(buildExportFileName('  Arvind Kumar ', 'book-label', 'png')).toBe('arvind_kumar_book-label_1086x614.png');
    expect(buildExportFileName('José Ñúñez', 'id-card', 'jpeg')).toBe('jose_nunez_id-card_1086x614.jpg');
  });
  it('never produces an empty base name', () => {
    expect(buildExportFileName('', 'book-label', 'png')).toBe('name_slip_book-label_1086x614.png');
    expect(buildExportFileName('അരവിന്ദ്', 'book-label', 'png')).toBe('name_slip_book-label_1086x614.png');
  });
});

describe('validatePhotoFile', () => {
  it('accepts common photo types under the limit', () => {
    expect(validatePhotoFile({ type: 'image/jpeg', size: 1000 })).toBeNull();
    expect(validatePhotoFile({ type: 'image/webp', size: 1000 })).toBeNull();
  });
  it('rejects other types, oversize and empty files', () => {
    expect(validatePhotoFile({ type: 'application/pdf', size: 1000 })).toMatch(/PNG, JPG or WEBP/);
    expect(validatePhotoFile({ type: 'image/png', size: MAX_PHOTO_BYTES + 1 })).toMatch(/limit is 10 MB/);
    expect(validatePhotoFile({ type: 'image/png', size: 0 })).toMatch(/empty/);
  });
});

describe('formatClassSection', () => {
  it('omits missing parts instead of inventing defaults', () => {
    expect(formatClassSection('3', 'A')).toBe('3 - Div A');
    expect(formatClassSection('3', '')).toBe('3');
    expect(formatClassSection('', 'B')).toBe('Div B');
    expect(formatClassSection(' ', ' ')).toBe('');
  });
});
