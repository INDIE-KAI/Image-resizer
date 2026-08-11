import React from 'react';
import {
  Link,
  Unlink,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Sliders,
  Sparkles,
  Maximize2,
  ArrowRightLeft,
  Grid,
} from 'lucide-react';
import { DimensionPreset, FitMode, ImageFile, OutputFormat, ResizeSettings, SmoothingQuality } from '../types';
import { POPULAR_PRESETS } from '../utils/imageUtils';

interface ControlPanelProps {
  imageFile: ImageFile;
  settings: ResizeSettings;
  onUpdateSettings: (newSettings: Partial<ResizeSettings>) => void;
  onApplyPreset: (preset: DimensionPreset) => void;
  onScalePercentage: (pct: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  imageFile,
  settings,
  onUpdateSettings,
  onApplyPreset,
  onScalePercentage,
}) => {
  // Handle width change
  const handleWidthChange = (val: number) => {
    const newW = Math.max(1, val);
    if (settings.maintainAspectRatio && imageFile.aspectRatio > 0) {
      const newH = Math.round(newW / imageFile.aspectRatio);
      onUpdateSettings({ width: newW, height: newH });
    } else {
      onUpdateSettings({ width: newW });
    }
  };

  // Handle height change
  const handleHeightChange = (val: number) => {
    const newH = Math.max(1, val);
    if (settings.maintainAspectRatio && imageFile.aspectRatio > 0) {
      const newW = Math.round(newH * imageFile.aspectRatio);
      onUpdateSettings({ width: newW, height: newH });
    } else {
      onUpdateSettings({ height: newH });
    }
  };

  // Swap width and height
  const handleSwapDimensions = () => {
    onUpdateSettings({
      width: settings.height,
      height: settings.width,
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-slate-100 text-base">Resize Settings</h3>
        </div>
        <span className="text-xs text-slate-400 bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
          Original: {imageFile.originalWidth} × {imageFile.originalHeight} px
        </span>
      </div>

      {/* Quick Percentage Scale Preset Chips */}
      <div>
        <label className="block text-xs font-medium text-slate-300 mb-2">
          Quick Scale (% of original)
        </label>
        <div className="grid grid-cols-6 gap-1.5">
          {[25, 50, 75, 100, 150, 200].map((pct) => {
            const isSelected =
              Math.round((settings.width / imageFile.originalWidth) * 100) === pct;
            return (
              <button
                key={pct}
                onClick={() => onScalePercentage(pct)}
                className={`py-1.5 px-2 text-xs font-semibold rounded-lg border transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                {pct}%
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Dimensions (Width & Height) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-slate-300">
            Custom Dimensions (Pixels)
          </label>
          <button
            onClick={() => onUpdateSettings({ maintainAspectRatio: !settings.maintainAspectRatio })}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border transition-colors ${
              settings.maintainAspectRatio
                ? 'bg-indigo-950/70 border-indigo-700 text-indigo-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle Lock Aspect Ratio"
          >
            {settings.maintainAspectRatio ? (
              <>
                <Link className="w-3.5 h-3.5 text-indigo-400" />
                <span>Locked Ratio</span>
              </>
            ) : (
              <>
                <Unlink className="w-3.5 h-3.5 text-slate-400" />
                <span>Unlocked</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Width */}
          <div className="flex-1 relative">
            <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">W:</span>
            <input
              type="number"
              min="1"
              max="20000"
              value={settings.width || ''}
              onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
              className="w-full bg-slate-950 border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-xl pl-9 pr-8 py-2 text-sm text-slate-100 font-mono font-medium outline-none transition-all"
            />
            <span className="absolute right-3 top-2.5 text-xs text-slate-500">px</span>
          </div>

          {/* Swap button */}
          <button
            onClick={handleSwapDimensions}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors"
            title="Swap Width and Height"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>

          {/* Height */}
          <div className="flex-1 relative">
            <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-mono">H:</span>
            <input
              type="number"
              min="1"
              max="20000"
              value={settings.height || ''}
              onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
              className="w-full bg-slate-950 border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-xl pl-9 pr-8 py-2 text-sm text-slate-100 font-mono font-medium outline-none transition-all"
            />
            <span className="absolute right-3 top-2.5 text-xs text-slate-500">px</span>
          </div>
        </div>
      </div>

      {/* Social & Popular Dimension Presets */}
      <div>
        <label className="block text-xs font-medium text-slate-300 mb-2 flex items-center gap-1.5">
          <Grid className="w-3.5 h-3.5 text-indigo-400" />
          <span>Popular Presets</span>
        </label>
        <select
          onChange={(e) => {
            const found = POPULAR_PRESETS.find((p) => p.id === e.target.value);
            if (found) onApplyPreset(found);
          }}
          className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs focus:border-cyan-500 outline-none cursor-pointer"
          defaultValue=""
        >
          <option value="" disabled>
            -- Choose a preset (Social, Web, Passport...) --
          </option>
          <optgroup label="Social Media">
            {POPULAR_PRESETS.filter((p) => p.category === 'social').map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label} ({preset.width}x{preset.height})
              </option>
            ))}
          </optgroup>
          <optgroup label="Web & Banners">
            {POPULAR_PRESETS.filter((p) => p.category === 'web' || p.category === 'standard').map(
              (preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label} ({preset.width}x{preset.height})
                </option>
              )
            )}
          </optgroup>
          <optgroup label="Print & ID">
            {POPULAR_PRESETS.filter((p) => p.category === 'print').map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label} ({preset.width}x{preset.height})
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      {/* Output Format & Quality */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Format */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-2">
            Target Format
          </label>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(
              [
                { label: 'JPG', value: 'image/jpeg' },
                { label: 'PNG', value: 'image/png' },
                { label: 'WebP', value: 'image/webp' },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                onClick={() => onUpdateSettings({ format: item.value as OutputFormat })}
                className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  settings.format === item.value
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Fit Mode */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-2">
            Fit / Resize Behavior
          </label>
          <select
            value={settings.fitMode}
            onChange={(e) => onUpdateSettings({ fitMode: e.target.value as FitMode })}
            className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl px-3 py-2 text-xs outline-none"
          >
            <option value="stretch">Stretch to exact size</option>
            <option value="contain">Contain (Fit inside ratio)</option>
            <option value="cover">Crop Fill (Cover ratio)</option>
          </select>
        </div>
      </div>

      {/* Quality Slider (for JPG & WEBP) */}
      {settings.format !== 'image/png' && (
        <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">
              Compression Quality
            </label>
            <span className="text-xs font-mono font-semibold text-cyan-400">
              {Math.round(settings.quality * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.05"
            max="1.0"
            step="0.05"
            value={settings.quality}
            onChange={(e) => onUpdateSettings({ quality: parseFloat(e.target.value) })}
            className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>Small File</span>
            <span>Balanced</span>
            <span>Max Quality</span>
          </div>
        </div>
      )}

      {/* Rotate & Flip Tools */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-slate-300">
          Rotate & Flip
        </label>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              onUpdateSettings({ rotation: (settings.rotation - 90 + 360) % 360 })
            }
            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-xl border border-slate-700 transition-colors"
            title="Rotate Left 90°"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>-90°</span>
          </button>
          <button
            onClick={() =>
              onUpdateSettings({ rotation: (settings.rotation + 90) % 360 })
            }
            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-xl border border-slate-700 transition-colors"
            title="Rotate Right 90°"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>+90°</span>
          </button>
          <button
            onClick={() => onUpdateSettings({ flipH: !settings.flipH })}
            className={`p-2 rounded-xl border transition-colors ${
              settings.flipH
                ? 'bg-blue-950 border-blue-600 text-blue-300'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title="Flip Horizontally"
          >
            <FlipHorizontal className="w-4 h-4" />
          </button>
          <button
            onClick={() => onUpdateSettings({ flipV: !settings.flipV })}
            className={`p-2 rounded-xl border transition-colors ${
              settings.flipV
                ? 'bg-blue-950 border-blue-600 text-blue-300'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title="Flip Vertically"
          >
            <FlipVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Advanced Smoothing Quality */}
      <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
        <span className="text-slate-400">Resampling Smoothing:</span>
        <select
          value={settings.smoothingQuality}
          onChange={(e) =>
            onUpdateSettings({ smoothingQuality: e.target.value as SmoothingQuality })
          }
          className="bg-slate-950 border border-slate-700 text-slate-300 rounded-lg px-2.5 py-1 text-xs outline-none"
        >
          <option value="high">Bicubic (High Quality)</option>
          <option value="medium">Bilinear (Medium)</option>
          <option value="low">Pixelated / Sharp</option>
        </select>
      </div>
    </div>
  );
};
