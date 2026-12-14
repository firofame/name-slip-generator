import React from 'react';
import { Palette } from 'lucide-react';
import { CardDesignState, CardType, DesignStyle, LayoutOrientation, THEMES } from '../types';

interface DesignPanelProps {
  state: CardDesignState;
  onChange: (updatedFields: Partial<CardDesignState>) => void;
}

const inputCls =
  'w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-hidden focus:border-sky-500 transition-colors';
const labelCls = 'text-xs text-slate-400 font-mono uppercase';

function Segmented<T extends string>({
  name,
  value,
  options,
  onSelect,
}: {
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onSelect: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onSelect(o.value)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            value === o.value
              ? 'bg-sky-600 border-sky-500 text-white'
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function DesignPanel({ state, onChange }: DesignPanelProps) {
  const isPlayful = state.designStyle === 'playful-doodle';
  const layoutOptions: { value: LayoutOrientation; label: string }[] = [
    { value: 'left-photo', label: 'Photo left' },
    { value: 'right-photo', label: 'Photo right' },
  ];

  return (
    <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 shadow-xl space-y-4">
      <h3 className="text-sm font-semibold tracking-wide text-slate-200 flex items-center gap-2">
        <Palette className="text-pink-400" size={16} /> 3. DESIGN & LAYOUT
      </h3>

      <div className="space-y-1.5">
        <span className={labelCls}>Style</span>
        <Segmented<DesignStyle>
          name="Style"
          value={state.designStyle}
          options={[
            { value: 'playful-doodle', label: 'Playful doodle' },
            { value: 'professional', label: 'Professional' },
          ]}
          onSelect={(designStyle) =>
            onChange(
              designStyle === 'professional' && state.bgPattern === 'doodle'
                ? { designStyle, bgPattern: 'gradient', fontStyle: 'sans' }
                : { designStyle }
            )
          }
        />
      </div>

      {!isPlayful && (
        <div className="space-y-1.5">
          <span className={labelCls}>Card type</span>
          <Segmented<CardType>
            name="Card type"
            value={state.cardType}
            options={[
              { value: 'book-label', label: 'Book label' },
              { value: 'id-card', label: 'ID card' },
            ]}
            onSelect={(cardType) => onChange({ cardType })}
          />
        </div>
      )}

      <div className="space-y-1.5">
        <span className={labelCls}>Photo position</span>
        <Segmented<LayoutOrientation>
          name="Photo position"
          value={state.layout === 'top-photo' ? 'left-photo' : state.layout}
          options={layoutOptions}
          onSelect={(layout) => onChange({ layout })}
        />
      </div>

      <div className="space-y-1.5">
        <span className={labelCls}>Colour theme</span>
        <div className="flex flex-wrap gap-2">
          {THEMES.map((t) => {
            const active = t.primaryColor === state.primaryColor && t.secondaryColor === state.secondaryColor;
            return (
              <button
                key={t.name}
                type="button"
                aria-pressed={active}
                title={t.name}
                onClick={() =>
                  onChange({
                    primaryColor: t.primaryColor,
                    secondaryColor: t.secondaryColor,
                    backgroundColor: t.backgroundColor,
                    ...(isPlayful ? { bgPattern: t.bgPattern, fontStyle: t.fontStyle } : {}),
                  })
                }
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[11px] ${
                  active ? 'border-sky-500 bg-slate-900 text-white' : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span className="w-3 h-3 rounded-full" style={{ background: t.primaryColor }} />
                <span className="w-3 h-3 rounded-full" style={{ background: t.secondaryColor }} />
                {t.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ['primaryColor', 'Primary'],
            ['secondaryColor', 'Accent'],
            ['backgroundColor', 'Background'],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="space-y-1">
            <label htmlFor={`color_${key}`} className="text-[10px] text-slate-400 font-mono uppercase">
              {label}
            </label>
            <input
              id={`color_${key}`}
              type="color"
              value={state[key]}
              onChange={(e) => onChange({ [key]: e.target.value })}
              className="w-full h-8 bg-slate-900 border border-slate-700 rounded-lg cursor-pointer"
            />
          </div>
        ))}
      </div>

      {!isPlayful && (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label htmlFor="bg_pattern" className={labelCls}>Pattern</label>
            <select
              id="bg_pattern"
              value={state.bgPattern}
              onChange={(e) => onChange({ bgPattern: e.target.value as CardDesignState['bgPattern'] })}
              className={inputCls}
            >
              <option value="gradient">Gradient</option>
              <option value="solid">Solid</option>
              <option value="dots">Dots</option>
              <option value="grid">Grid</option>
              <option value="stripes">Stripes</option>
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="font_style" className={labelCls}>Font</label>
            <select
              id="font_style"
              value={state.fontStyle}
              onChange={(e) => onChange({ fontStyle: e.target.value as CardDesignState['fontStyle'] })}
              className={inputCls}
            >
              <option value="sans">Sans (Outfit)</option>
              <option value="serif">Serif (Playfair)</option>
              <option value="display">Display (Space Grotesk)</option>
              <option value="mono">Mono (Fira Code)</option>
            </select>
          </div>
        </div>
      )}

      <div className="space-y-1">
        <label htmlFor="custom_title" className={labelCls}>Title (optional)</label>
        <input
          id="custom_title"
          type="text"
          value={state.customTitle}
          maxLength={24}
          onChange={(e) => onChange({ customTitle: e.target.value })}
          className={inputCls}
          placeholder="e.g. STUDENT ID"
        />
      </div>

      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={state.showBarcode}
            onChange={(e) => onChange({ showBarcode: e.target.checked })}
            className="w-4 h-4 accent-sky-500"
          />
          Decorative barcode
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={state.showSignatureLine}
            onChange={(e) => onChange({ showSignatureLine: e.target.checked })}
            className="w-4 h-4 accent-sky-500"
          />
          Signature line
        </label>
      </div>
      {state.showBarcode && (
        <div className="space-y-1">
          <label htmlFor="barcode_value" className={labelCls}>Barcode text</label>
          <input
            id="barcode_value"
            type="text"
            value={state.barcodeValue}
            maxLength={20}
            onChange={(e) => onChange({ barcodeValue: e.target.value })}
            className={inputCls}
          />
        </div>
      )}
    </div>
  );
}
