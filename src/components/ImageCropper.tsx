import React, { useRef, useState, useEffect } from 'react';
import { CardDesignState } from '../types';
import { Upload, RotateCw, Move, RefreshCw, UserCheck } from 'lucide-react';
import { ACCEPTED_PHOTO_TYPES, validatePhotoFile } from '../utils/photoFile';

interface ImageCropperProps {
  state: CardDesignState;
  onChange: (updatedFields: Partial<CardDesignState>) => void;
}

export default function ImageCropper({ state, onChange }: ImageCropperProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOffsetStart, setDragOffsetStart] = useState({ x: 0, y: 0 });
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 210, height: 280 });

  const pW = state.designStyle === 'playful-doodle' ? 255 : 260;
  const pH = state.designStyle === 'playful-doodle' ? 320 : 330;

  // Track viewport container dimension updates
  useEffect(() => {
    if (viewportRef.current) {
      setViewportSize({
        width: viewportRef.current.clientWidth || 210,
        height: viewportRef.current.clientHeight || 280
      });
    }

    if (typeof ResizeObserver !== 'undefined' && viewportRef.current) {
      const observer = new ResizeObserver((entries) => {
        if (entries[0]) {
          const { width, height } = entries[0].contentRect;
          if (width > 0 && height > 0) {
            setViewportSize({ width, height });
          }
        }
      });
      observer.observe(viewportRef.current);
      return () => observer.disconnect();
    }
  }, [pW, pH]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset so choosing the same file again still fires onChange
    e.target.value = '';
    if (file) {
      const problem = validatePhotoFile(file);
      setUploadError(problem);
      if (problem) return;
      const reader = new FileReader();
      reader.onerror = () => setUploadError('Could not read that file. Please try another photo.');
      reader.onload = (event) => {
        if (event.target?.result) {
          onChange({
            photoUrl: event.target.result as string,
            photoZoom: 1.2,
            photoPanX: 0,
            photoPanY: 0,
            photoRotate: 0
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag to pan image offset calculations
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!state.photoUrl) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setDragOffsetStart({ x: state.photoPanX, y: state.photoPanY });
    e.preventDefault();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !state.photoUrl) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    
    // Scale the translation drag gestures based on the ratio between canvas-coordinate space and rendering clientWidth
    const scaleFactor = viewportSize.width / pW;
    onChange({
      photoPanX: dragOffsetStart.x + dx / scaleFactor,
      photoPanY: dragOffsetStart.y + dy / scaleFactor,
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Touch controls for mobile support
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!state.photoUrl || e.touches.length === 0) return;
    setIsDragging(true);
    const touch = e.touches[0];
    setDragStart({ x: touch.clientX, y: touch.clientY });
    setDragOffsetStart({ x: state.photoPanX, y: state.photoPanY });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging || !state.photoUrl || e.touches.length === 0) return;
    const touch = e.touches[0];
    const dx = touch.clientX - dragStart.x;
    const dy = touch.clientY - dragStart.y;
    
    const scaleFactor = viewportSize.width / pW;
    onChange({
      photoPanX: dragOffsetStart.x + dx / scaleFactor,
      photoPanY: dragOffsetStart.y + dy / scaleFactor,
    });
  };

  const rotatePhoto = () => {
    const nextRotate = (state.photoRotate + 90) % 360;
    onChange({ photoRotate: nextRotate });
  };

  const resetCropper = () => {
    onChange({
      photoZoom: 1.2,
      photoPanX: 0,
      photoPanY: 0,
      photoRotate: 0
    });
  };

  const triggerUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Scale stored coordinate canvas offsets to fit the viewport container on design aspect ratio
  const scaleFactor = viewportSize.width / pW;
  const transformX = state.photoPanX * scaleFactor;
  const transformY = state.photoPanY * scaleFactor;

  let imageStyle: React.CSSProperties = {
    transform: `translate(${transformX}px, ${transformY}px) scale(${state.photoZoom}) rotate(${state.photoRotate}deg)`,
    transition: isDragging ? 'none' : 'transform 0.1s cubic-bezier(0.16, 1, 0.3, 1)',
  };

  return (
    <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 shadow-xl flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-wide text-slate-200">
          STUDENT PHOTO WORKSPACE
        </h3>
        {state.photoUrl && (
          <span className="text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
            <UserCheck size={10} /> ACTIVE PHOTO
          </span>
        )}
      </div>

      {/* Main Drag-to-Pan Window Frame with exact aspect ratio mapping */}
      <div
        ref={viewportRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUpOrLeave}
        id="photo_crop_viewport"
        style={{ aspectRatio: `${pW} / ${pH}` }}
        className={`relative w-full max-w-[210px] mx-auto rounded-xl border-2 overflow-hidden cursor-move bg-slate-950 flex items-center justify-center transition-all ${
          isDragging 
            ? 'border-sky-500 shadow-sky-500/20 scale-[1.02]' 
            : state.photoUrl 
              ? 'border-slate-600 hover:border-slate-500 hover:shadow-lg' 
              : 'border-dashed border-slate-700/80 hover:border-slate-600'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept={ACCEPTED_PHOTO_TYPES.join(',')}
          aria-label="Upload student photo"
          data-testid="photo_input"
          className="hidden"
        />

        {state.photoUrl ? (
          <>
            <img
              src={state.photoUrl}
              alt="Uploaded Preview"
              style={imageStyle}
              referrerPolicy="no-referrer"
              className="absolute w-full h-full object-cover pointer-events-none origin-center"
            />
            {/* Visual Guide Overlay lines */}
            <div className="absolute inset-0 border border-white/25 pointer-events-none flex flex-col justify-between p-6">
              <div className="flex justify-between w-full opacity-60">
                <div className="w-3 h-3 border-t border-l border-white"></div>
                <div className="w-3 h-3 border-t border-r border-white"></div>
              </div>
              <div className="text-[10px] text-white/50 text-center font-mono select-none flex items-center justify-center gap-1 bg-black/40 px-2 py-1 rounded backdrop-blur-xs self-center">
                <Move size={12} className="animate-pulse" /> DRAG TO POSITION
              </div>
              <div className="flex justify-between w-full opacity-60">
                <div className="w-3 h-3 border-b border-l border-white"></div>
                <div className="w-3 h-3 border-b border-r border-white"></div>
              </div>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={triggerUploadClick}
            className="flex flex-col items-center justify-center text-center p-4 hover:scale-105 transition-all text-slate-400 hover:text-slate-200 h-full w-full"
          >
            <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mb-3 text-sky-500">
              <Upload size={20} />
            </div>
            <span className="text-xs font-semibold">Upload Student Photo</span>
            <span className="text-[9px] text-slate-500 mt-1 uppercase font-mono">PNG / JPG / WEBP up to 10MB</span>
          </button>
        )}
      </div>

      {uploadError && (
        <p role="alert" className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg p-2 text-center">
          {uploadError}
        </p>
      )}

      {/* Upload & Crop Adjuster Bar */}
      {state.photoUrl && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          {/* Zoom Adjuster Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-400 font-mono">
              <span>PHOTO ZOOM (SCALE)</span>
              <span className="text-sky-400 font-semibold">{state.photoZoom.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              aria-label="Photo zoom"
              min="1.0"
              max="5.0"
              step="0.05"
              value={state.photoZoom}
              onChange={(e) => onChange({ photoZoom: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
          </div>

          {/* Action Row */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={rotatePhoto}
              type="button"
              className="flex items-center justify-center gap-1 text-[11px] font-semibold py-2 px-1 bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 rounded-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
              title="Rotate Image 90 Degrees"
            >
              <RotateCw size={13} className="text-amber-400" /> Rotate 90°
            </button>
            <button
              onClick={resetCropper}
              type="button"
              className="flex items-center justify-center gap-1 text-[11px] font-semibold py-2 px-1 bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600 rounded-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
              title="Reset Position and Zoom"
            >
              <RefreshCw size={13} className="text-emerald-400" /> Reset Adjusts
            </button>
            <button
              onClick={triggerUploadClick}
              type="button"
              className="flex items-center justify-center gap-1 text-[11px] font-semibold py-2 px-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Upload size={13} /> Replace File
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
