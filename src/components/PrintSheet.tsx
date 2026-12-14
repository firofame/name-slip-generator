import React, { useEffect, useRef } from 'react';
import { SLIP, slipsPerA4Page } from '../utils/printSpec';

interface PrintSheetProps {
  imageUrl: string;
  copies: number;
  /** Called once every slip image has decoded, i.e. the sheet is ready to print. */
  onReady?: () => void;
}

/**
 * Print-only A4 layout: slips are tiled at exactly SLIP.widthMm x SLIP.heightMm with
 * dashed cut guides. Hidden on screen; the rest of the app is hidden when printing.
 */
export default function PrintSheet({ imageUrl, copies, onReady }: PrintSheetProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { cols, perPage } = slipsPerA4Page();
  const pages: number[][] = [];
  for (let i = 0; i < copies; i += perPage) {
    pages.push(Array.from({ length: Math.min(perPage, copies - i) }, (_, k) => i + k));
  }

  useEffect(() => {
    if (!onReady || !rootRef.current) return;
    let cancelled = false;
    const imgs: HTMLImageElement[] = Array.from(rootRef.current.querySelectorAll<HTMLImageElement>('img'));
    Promise.all(imgs.map((img) => img.decode().catch(() => undefined))).then(() => {
      if (!cancelled) onReady();
    });
    return () => {
      cancelled = true;
    };
    // Re-run only when a new image is prepared for printing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrl]);

  return (
    <div ref={rootRef} id="print_sheet" className="print-sheet" aria-hidden="true">
      {pages.map((slips, p) => (
        <div
          key={p}
          className="print-page"
          style={{ gridTemplateColumns: `repeat(${cols}, ${SLIP.widthMm}mm)` }}
        >
          {slips.map((n) => (
            <img
              key={n}
              src={imageUrl}
              alt=""
              className="print-slip"
              style={{ width: `${SLIP.widthMm}mm`, height: `${SLIP.heightMm}mm` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
