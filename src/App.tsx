import React, { useRef, useState, useEffect } from 'react';
import { CardDesignState, INITIAL_STATE } from './types';
import EditorPanel from './components/EditorPanel';
import DesignPanel from './components/DesignPanel';
import ImageCropper from './components/ImageCropper';
import PrintSheet from './components/PrintSheet';
import { drawCardToCanvas } from './utils/canvasExporter';
import { withPrintDpi } from './utils/imageDpi';
import { SLIP, slipsPerA4Page } from './utils/printSpec';
import { useCanvasFonts, ensureCanvasFonts } from './utils/fonts';
import { buildExportFileName } from './utils/fileName';
import { 
  Download, 
  Printer, 
  ShieldCheck, 
  FileImage, 
  HelpCircle, 
  Sparkles, 
  RefreshCw, 
  Layers, 
  CheckCircle2,
  Maximize2
} from 'lucide-react';

export default function App() {
  const [state, setState] = useState<CardDesignState>(INITIAL_STATE);
  const [userImage, setUserImage] = useState<HTMLImageElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg'>('png');
  const [exportComplete, setExportComplete] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  // Raw field text, so the field can be cleared while typing a new number
  const [printCopiesText, setPrintCopiesText] = useState('1');
  const printCopies = Math.max(1, Math.min(100, Math.floor(Number(printCopiesText)) || 1));
  const [printImageUrl, setPrintImageUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fontsVersion = useCanvasFonts();
  const { perPage } = slipsPerA4Page();

  // Synchronize image element loading whenever the photoUrl state changes
  useEffect(() => {
    if (!state.photoUrl) {
      setUserImage(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = state.photoUrl;
    img.onload = () => {
      // Ignore a load that finishes after the photo was replaced or reset
      if (!cancelled) setUserImage(img);
    };
    img.onerror = () => {
      if (cancelled) return;
      console.error("Failed to load source image into HTMLImageElement");
      setUserImage(null);
    };
    return () => {
      cancelled = true;
    };
  }, [state.photoUrl]);

  // Re-draw canvas whenever state, image assets or web fonts finish loading
  useEffect(() => {
    if (canvasRef.current) {
      drawCardToCanvas(canvasRef.current, state, userImage, { placeholderHint: true });
    }
  }, [state, userImage, fontsVersion]);

  // Release the print image once it is replaced
  useEffect(() => {
    return () => {
      if (printImageUrl) URL.revokeObjectURL(printImageUrl);
    };
  }, [printImageUrl]);

  /** Renders the final artwork (no on-screen hints) to a DPI-tagged image blob. */
  const renderFinalImage = async (format: 'png' | 'jpeg'): Promise<Blob> => {
    await ensureCanvasFonts();
    const canvas = document.createElement('canvas');
    drawCardToCanvas(canvas, state, userImage, { placeholderHint: false });
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mimeType, 0.95));
    if (!blob) throw new Error('The browser could not encode the image.');
    return withPrintDpi(blob, SLIP.dpi);
  };

  const handleStateChange = (updatedFields: Partial<CardDesignState>) => {
    setState((prev) => ({
      ...prev,
      ...updatedFields,
    }));
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportComplete(false);
    setExportError(null);
    try {
      const blob = await renderFinalImage(exportFormat);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = buildExportFileName(state.studentName, state.cardType, exportFormat);
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setExportComplete(true);
      setTimeout(() => setExportComplete(false), 4000);
    } catch (err) {
      console.error('Export creation failed:', err);
      setExportError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = async () => {
    setExportError(null);
    try {
      const blob = await renderFinalImage('png');
      setPrintImageUrl(URL.createObjectURL(blob));
      // PrintSheet calls window.print() once every slip image has decoded
    } catch (err) {
      console.error('Print preparation failed:', err);
      setExportError(err instanceof Error ? err.message : 'Print failed.');
    }
  };

  const resetAllFields = () => {
    if (window.confirm("Are you sure you want to restore all fields to their default state?")) {
      setState(INITIAL_STATE);
      setUserImage(null);
    }
  };

  return (
    <>
    <div className="print:hidden min-h-screen bg-slate-900 text-slate-100 flex flex-col antialiased custom-scrollbar selection:bg-sky-500 selection:text-white">
      {/* 1. APP HERO HEADER BRAND (No telemetry, no simulated container ports) */}
      <header className="border-b border-slate-800 bg-slate-950/70 backdrop-blur-md sticky top-0 z-40 transition-all">
        <div id="app_header_container" className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/10">
              <Sparkles className="text-white animate-pulse" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                Photo Name Slip Studio
              </h1>
              <p className="text-xs text-slate-400">
                Generate high-resolution physical printing labels at exactly <span className="font-mono text-sky-400">1086 × 614 px</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={resetAllFields}
              type="button"
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/80 hover:border-slate-600 hover:scale-[1.02] active:scale-[0.98] transition-all"
              title="Reset configuration template"
            >
              <RefreshCw size={12} />
              Reset Config
            </button>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full font-mono font-medium flex items-center gap-1">
              <ShieldCheck size={11} /> 100% SECURE & LOCAL PROCESS
            </span>
          </div>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE CONTENT */}
      <main id="studio_workspace_main" className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Designer & Photo Editing Suite (6/12 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-6 order-2 lg:order-1">
          {/* Photo Sifting Widget placed prominently */}
          <ImageCropper state={state} onChange={handleStateChange} />
          
          {/* Form details */}
          <EditorPanel state={state} onChange={handleStateChange} />

          {/* Card type, theme and layout controls */}
          <DesignPanel state={state} onChange={handleStateChange} />
        </section>

        {/* RIGHT COLUMN: Real-Time Theatre Preview & Print Settings (7/12 cols) */}
        <section className="lg:col-span-7 flex flex-col gap-6 order-1 lg:order-2 lg:sticky lg:top-[90px]">
          
          {/* THE PREVIEW CONTAINER - High contrast back plate */}
          <div className="bg-slate-950/80 p-4 sm:p-6 rounded-3xl border border-slate-800 shadow-2xl relative flex flex-col items-center">
            
            {/* Sizing grid overlay marker coordinates */}
            <div className="w-full flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-ping"></span>
                <span className="text-xs font-bold text-slate-300 tracking-wider">LIVE HIGH-RESOLUTION VIEWPORT</span>
              </div>
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-md px-2 py-0.5 text-[10px] text-slate-400 font-mono">
                <Maximize2 size={10} className="text-sky-400" />
                <span>Aspect Ratio ~ {(SLIP.widthPx / SLIP.heightPx).toFixed(3)}</span>
              </div>
            </div>

            {/* The canvas representing actual 300DPI physical dimensions scaled dynamically on screen */}
            <div className="w-full aspect-[1086/614] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 relative group flex items-center justify-center max-w-[580px] lg:max-w-full">
              <canvas
                ref={canvasRef}
                id="slip_preview_canvas"
                width={SLIP.widthPx}
                height={SLIP.heightPx}
                role="img"
                aria-label={`Name slip preview for ${state.studentName || 'unnamed student'}`}
                style={{ width: '100%', height: '100%' }}
                className="block select-none pointer-events-none transition-all outline-hidden object-contain"
              />
            </div>

            {/* Print Dimensions & Quality indicators */}
            <div className="grid grid-cols-3 gap-3 w-full mt-4 text-center">
              <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/40">
                <span className="block text-[10px] text-slate-500 font-mono">DIGITAL SIZE</span>
                <span className="text-xs font-bold text-slate-300 font-mono">1086 × 614 px</span>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/40">
                <span className="block text-[10px] text-slate-500 font-mono">PHYSICAL SIZE</span>
                <span className="text-xs font-bold text-emerald-400">9.2 × 5.2 cm</span>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/40">
                <span className="block text-[10px] text-slate-500 font-mono">PRINT DENSITY</span>
                <span className="text-xs font-bold text-amber-500 font-mono">300 DPI (High)</span>
              </div>
            </div>

          </div>

          {/* EXPORT OPTIONS CARD */}
          <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 shadow-xl space-y-4">
            <h3 className="text-sm font-semibold tracking-wide text-slate-200 flex items-center gap-1.5">
              <Printer className="text-emerald-400" size={16} /> DOWNLOAD & EXPORT CONFIGURATION
            </h3>

            {/* Format Switcher */}
            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 font-mono block">CHOOSE EXPORT COMPILATION FORMAT</span>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer text-slate-300 hover:text-white select-none">
                  <input
                    type="radio"
                    name="export-format"
                    checked={exportFormat === 'png'}
                    onChange={() => setExportFormat('png')}
                    className="w-4 h-4 text-sky-500 bg-slate-900 border-slate-700 focus:ring-0 accent-sky-500"
                  />
                  PNG (Lossless - Recommended)
                </label>
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer text-slate-300 hover:text-white select-none">
                  <input
                    type="radio"
                    name="export-format"
                    checked={exportFormat === 'jpeg'}
                    onChange={() => setExportFormat('jpeg')}
                    className="w-4 h-4 text-sky-500 bg-slate-900 border-slate-700 focus:ring-0 accent-sky-500"
                  />
                  JPEG (Smaller File)
                </label>
              </div>
            </div>

            {/* Dynamic Export Button */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                onClick={handleExport}
                disabled={isExporting}
                type="button"
                id="export_high_res_image"
                className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all shadow-lg ${
                  isExporting
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed border border-slate-600'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-emerald-500/10'
                }`}
              >
                {isExporting ? (
                  <>
                    <RefreshCw className="animate-spin" size={18} />
                    Preparing image...
                  </>
                ) : (
                  <>
                    <Download size={18} />
                    Download High-Res Image
                  </>
                )}
              </button>
            </div>

            {/* Direct print at exact physical size */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 pt-1 border-t border-slate-700/60">
              <div className="space-y-1">
                <label htmlFor="print_copies" className="text-xs text-slate-400 font-mono block">COPIES ON A4 ({perPage} PER PAGE)</label>
                <input
                  id="print_copies"
                  type="number"
                  min={1}
                  max={100}
                  value={printCopiesText}
                  onChange={(e) => setPrintCopiesText(e.target.value)}
                  onBlur={() => setPrintCopiesText(String(printCopies))}
                  className="w-28 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-hidden focus:border-sky-500"
                />
              </div>
              <button
                type="button"
                onClick={() => setPrintCopiesText(String(perPage))}
                className="py-2 px-3 rounded-lg text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600"
              >
                Fill a sheet ({perPage})
              </button>
              <button
                type="button"
                id="print_slips"
                onClick={handlePrint}
                className="flex-1 py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white"
              >
                <Printer size={16} /> Print at exact 9.2 × 5.2 cm
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              In the print dialog keep <strong className="text-slate-300">Scale: 100%</strong> / "Actual size" (not "Fit to page"). Dashed lines are cut guides.
            </p>

            {exportError && (
              <div role="alert" className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 font-medium">
                {exportError}
              </div>
            )}

            {/* Status alerts */}
            {exportComplete && (
              <div role="status" className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 font-medium flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 size={16} />
                <span>Saved! {SLIP.widthPx} × {SLIP.heightPx} px tagged at {SLIP.dpi} DPI, so it opens at 9.2 × 5.2 cm in Word, Docs and photo printers.</span>
              </div>
            )}
          </div>

          {/* PRINT QUALITY & TROUBLESHOOTING GUIDE */}
          <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="text-xs font-bold text-slate-300 tracking-widest uppercase flex items-center gap-1.5">
              <HelpCircle size={14} className="text-sky-400" /> Printing & Sizing Manual (9.2 × 5.2 cm)
            </h4>
            
            <div className="text-xs text-slate-400 space-y-4 leading-relaxed">
              <div className="border-b border-slate-800/80 pb-3">
                <p className="mb-2">
                  <strong className="text-slate-200">📐 Aspect Ratio & Sizing Math:</strong>
                </p>
                <ul className="list-disc pl-4 space-y-1 text-slate-400">
                  <li>Your desired print size of <strong className="text-slate-300">9.2 × 5.2 cm</strong> has an aspect ratio of approximately <strong className="text-emerald-400 font-mono">1.77</strong> <span className="text-slate-500">({`9.2 ÷ 5.2 ≈ 1.769`})</span>.</li>
                  <li>Our template layout is designed with high precision for an identical match <span className="text-slate-500">({`1086 × 614 px ≈ 1.769`})</span>, meaning it will fit your physical size almost perfectly with less than 0.1% difference!</li>
                </ul>
              </div>

              <div id="printing_instructions_steps" className="space-y-3">
                <p className="font-bold text-slate-200">✨ How to print at exactly 9.2 × 5.2 cm:</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/60">
                    <span className="font-mono text-[10px] text-sky-400 font-bold block mb-1">METHOD 1: WORD / GOOGLE DOCS</span>
                    Insert the downloaded image. It is tagged {SLIP.dpi} DPI, so it should already measure 9.2 × 5.2 cm. If not, right-click it, choose <span className="text-slate-300">Size & Position</span> (or <span className="text-slate-300">Image Options</span>), and set the Width to <span className="text-slate-200 font-semibold">9.2 cm</span> and Height to <span className="text-slate-200 font-semibold">5.2 cm</span> (uncheck aspect ratio lock if needed for exact fit).
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/60">
                    <span className="font-mono text-[10px] text-emerald-400 font-bold block mb-1">METHOD 2: CANVA / PHOTOSHOP</span>
                    Create a custom-sized canvas of exactly <span className="text-slate-200 font-semibold">9.2 × 5.2 cm</span> inside your design editor, place your compiled template, and fit it perfectly to fill the bounds.
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/60">
                    <span className="font-mono text-[10px] text-amber-400 font-bold block mb-1">METHOD 3: PRINTER DIALOGUE</span>
                    Choose <span className="text-slate-300">100% scale</span> (uncheck "Fit to printable area" to avoid automatic shrinking margins) and output in <span className="text-slate-200 font-semibold">300 DPI High-Quality</span> mode.
                  </div>
                </div>
              </div>

              <div className="bg-emerald-950/10 border border-emerald-900/30 p-3 rounded-xl flex items-center gap-2.5">
                <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                <span className="text-[11px] text-slate-400">
                  <strong className="text-emerald-400 font-medium">Local Sandbox Isolation:</strong> All student metadata and picture crop adjustments take place 100% securely inside your browser. No sensitive assets are ever sent to external cloud nodes.
                </span>
              </div>
            </div>
          </div>

        </section>

      </main>

      {/* 3. FOOTER */}
      <footer className="border-t border-slate-800 bg-slate-950/40 py-5 mt-auto text-center text-xs text-slate-500">
        <p className="max-w-6xl mx-auto px-4">
          Photo Name Slip Studio — Pixel-Perfect high DPI digital generator. Fits wallet sleeves and subject book covers.
        </p>
      </footer>
    </div>
    {printImageUrl && (
      <PrintSheet
        imageUrl={printImageUrl}
        copies={printCopies}
        onReady={() => window.print()}
      />
    )}
    </>
  );
}
