import { describe, expect, it } from 'vitest';
import { fitText, TextMeasurer } from '../../src/utils/fitText';

/** Fake context: every character is 0.6 x font-size wide. */
function fakeCtx(): TextMeasurer {
  return {
    font: '',
    measureText(text: string) {
      const size = Number(/(\d+)px/.exec(this.font)?.[1] ?? 10);
      return { width: Array.from(text).length * size * 0.6 };
    },
  };
}
const fontFor = (s: number) => `bold ${s}px Test`;

describe('fitText', () => {
  it('keeps the base size when text fits', () => {
    const r = fitText(fakeCtx(), 'Arvind', 500, 28, fontFor);
    expect(r).toMatchObject({ text: 'Arvind', size: 28 });
  });

  it('shrinks long text to fit the width', () => {
    const ctx = fakeCtx();
    const text = 'Marion Villa Convent ISC School'; // 31 chars -> 520.8 px at 28px
    const r = fitText(ctx, text, 400, 28, fontFor, 12);
    expect(r.text).toBe(text);
    expect(r.size).toBeLessThan(28);
    expect(r.size).toBeGreaterThanOrEqual(12);
    ctx.font = r.font;
    expect(ctx.measureText(r.text).width).toBeLessThanOrEqual(400);
  });

  it('truncates with an ellipsis when even the minimum size overflows', () => {
    const ctx = fakeCtx();
    const r = fitText(ctx, 'A'.repeat(200), 100, 28, fontFor, 14);
    expect(r.size).toBe(14);
    expect(r.text.endsWith('…')).toBe(true);
    ctx.font = r.font;
    expect(ctx.measureText(r.text).width).toBeLessThanOrEqual(100);
  });

  it('handles empty text and non-positive widths', () => {
    expect(fitText(fakeCtx(), '', 100, 20, fontFor).text).toBe('');
    expect(fitText(fakeCtx(), 'abc', 0, 20, fontFor).text).toBe('');
  });
});
