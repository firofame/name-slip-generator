import { useEffect, useState } from 'react';

/**
 * Fonts the canvas renderer uses. Canvas text does not trigger web-font downloads by
 * itself, so without this the first render (and early exports) silently fall back to
 * system fonts with different metrics.
 */
export const CANVAS_FONTS = [
  '700 28px "Space Grotesk"',
  '400 28px "Space Grotesk"',
  '700 24px "Outfit"',
  '700 13px "Inter"',
  '500 12px "Fira Code"',
  '700 24px "Playfair Display"',
];

let pending: Promise<void> | null = null;

/** Resolves once all canvas fonts are loaded (or failed — e.g. offline — so we never block). */
export function ensureCanvasFonts(timeoutMs = 3000): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
  if (!pending) {
    const load = Promise.allSettled(CANVAS_FONTS.map((f) => document.fonts.load(f))).then(() => undefined);
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, timeoutMs));
    pending = Promise.race([load, timeout]);
  }
  return pending;
}

/** Returns a counter that bumps whenever web fonts finish loading, to trigger canvas redraws. */
export function useCanvasFonts(): number {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let alive = true;
    const bump = () => alive && setVersion((v) => v + 1);
    ensureCanvasFonts().then(bump);
    document.fonts?.addEventListener?.('loadingdone', bump);
    return () => {
      alive = false;
      document.fonts?.removeEventListener?.('loadingdone', bump);
    };
  }, []);
  return version;
}
