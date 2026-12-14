import { CardType } from '../types';
import { SLIP } from './printSpec';

/** e.g. "arvind_kumar_book-label_1086x614.png" — safe on every OS, never empty. */
export function buildExportFileName(studentName: string, cardType: CardType, format: 'png' | 'jpeg'): string {
  const base =
    studentName
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'name_slip';
  const ext = format === 'png' ? 'png' : 'jpg';
  return `${base}_${cardType}_${SLIP.widthPx}x${SLIP.heightPx}.${ext}`;
}
