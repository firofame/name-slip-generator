/** Minimal subset of CanvasRenderingContext2D needed for text fitting (easy to fake in tests). */
export interface TextMeasurer {
  font: string;
  measureText(text: string): { width: number };
}

/**
 * Picks the largest font size (<= baseSize, >= minSize) at which `text` fits in `maxWidth`.
 * `fontFor(size)` builds the CSS font string. If the text is still too wide at `minSize`
 * it is truncated with an ellipsis. Leaves `ctx.font` set to the chosen font.
 */
export function fitText(
  ctx: TextMeasurer,
  text: string,
  maxWidth: number,
  baseSize: number,
  fontFor: (size: number) => string,
  minSize = Math.max(8, Math.round(baseSize * 0.6))
): { text: string; size: number; font: string } {
  if (maxWidth <= 0 || !text) {
    ctx.font = fontFor(baseSize);
    return { text: maxWidth <= 0 ? '' : text, size: baseSize, font: ctx.font };
  }

  ctx.font = fontFor(baseSize);
  const width = ctx.measureText(text).width;
  if (width <= maxWidth) return { text, size: baseSize, font: ctx.font };

  // Text width scales ~linearly with font size, so jump straight to the estimate,
  // then step down to correct for hinting/kerning differences.
  let size = Math.max(minSize, Math.floor((baseSize * maxWidth) / width));
  ctx.font = fontFor(size);
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 1;
    ctx.font = fontFor(size);
  }
  if (ctx.measureText(text).width <= maxWidth) return { text, size, font: ctx.font };

  // Still too long at the minimum size: truncate with an ellipsis.
  const chars = Array.from(text);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ctx.measureText(chars.slice(0, mid).join('').trimEnd() + '…').width <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  const truncated = lo > 0 ? chars.slice(0, lo).join('').trimEnd() + '…' : '';
  return { text: truncated, size, font: ctx.font };
}

/** Draws `text` shrunk (and if necessary truncated) to fit within `maxWidth`. */
export function fillFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  fontFor: (size: number) => string,
  minSize?: number
) {
  const fitted = fitText(ctx, text, maxWidth, baseSize, fontFor, minSize);
  ctx.font = fitted.font;
  ctx.fillText(fitted.text, x, y);
  return fitted;
}
