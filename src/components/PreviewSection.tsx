import React, { useState } from 'react';
import {
  Download,
  Copy,
  Check,
  Eye,
  ArrowRight,
  Zap,
  Maximize2,
  Columns,
  Share2,
  ExternalLink,
  Sparkles,
  FileImage,
} from 'lucide-react';
import { ImageFile, ResizedResult } from '../types';
import { formatBytes, formatDimensions } from '../utils/imageUtils';

interface PreviewSectionProps {
  originalImage: ImageFile;
  result: ResizedResult | null;
  isProcessing: boolean;
  onDownload: () => void;
  onCopyClipboard: () => Promise<boolean>;
}

export const PreviewSection: React.FC<PreviewSectionProps> = ({
  originalImage,
  result,
  isProcessing,
  onDownload,
  onCopyClipboard,
}) => {
  const [viewMode, setViewMode] = useState<'resized' | 'compare' | 'original'>('resized');
  const [copied, setCopied] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleCopy = async () => {
    const success = await onCopyClipboard();
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Calculate file size difference percentage
  let savingsPercent = 0;
  let isSmaller = true;
  if (result) {
    const diff = originalImage.originalSize - result.size;
    savingsPercent = Math.round((Math.abs(diff) / originalImage.originalSize) * 100);
    isSmaller = diff >= 0;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      {/* Top Header & View Modes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Eye className="w-5 h-5 text-indigo-400" />
          <h3 className="font-semibold text-slate-100 text-base">Live Preview</h3>
          {isProcessing && (
            <span className="flex items-center gap-1.5 text-xs text-cyan-400 bg-cyan-950/60 px-2.5 py-0.5 rounded-full border border-cyan-800 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              Rendering...
            </span>
          )}
        </div>

        {/* View mode toggle */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setViewMode('resized')}
            className={`px-3 py-1.5 font-medium rounded-lg transition-all ${
              viewMode === 'resized'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Resized
          </button>
          <button
            onClick={() => setViewMode('compare')}
            className={`flex items-center gap-1 px-3 py-1.5 font-medium rounded-lg transition-all ${
              viewMode === 'compare'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Before / After</span>
          </button>
          <button
            onClick={() => setViewMode('original')}
            className={`px-3 py-1.5 font-medium rounded-lg transition-all ${
              viewMode === 'original'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Original
          </button>
        </div>
      </div>

      {/* Main Image Display Box */}
      <div className="relative w-full h-80 sm:h-96 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center p-2 group">
        {/* Transparent Checkerboard Background */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(#475569 1px, transparent 1px), radial-gradient(#475569 1px, #0f172a 1px)`,
            backgroundSize: '16px 16px',
            backgroundPosition: '0 0, 8px 8px',
          }}
        />

        {/* Compare Mode (Slider view) */}
        {viewMode === 'compare' && result ? (
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none">
            {/* Resized Image (Base) */}
            <img
              src={result.dataUrl}
              alt="Resized Preview"
              className="max-w-full max-h-full object-contain pointer-events-none"
            />

            {/* Original Image (Clipped Overlay) */}
            <div
              className="absolute inset-0 overflow-hidden flex items-center justify-center pointer-events-none"
              style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
            >
              <img
                src={originalImage.dataUrl}
                alt="Original Preview"
                className="max-w-full max-h-full object-contain"
              />
              <span className="absolute top-3 left-3 bg-slate-900/90 text-slate-200 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border border-slate-700">
                Original ({originalImage.originalWidth}×{originalImage.originalHeight})
              </span>
            </div>

            <span className="absolute top-3 right-3 bg-blue-900/90 text-blue-200 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border border-blue-700">
              Resized ({result.width}×{result.height})
            </span>

            {/* Drag Slider Handle */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-cyan-400 cursor-ew-resize z-10 flex items-center justify-center"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="w-7 h-7 -ml-3 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shadow-lg text-xs font-bold">
                ↔
              </div>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
          </div>
        ) : viewMode === 'original' ? (
          /* Original Mode */
          <div className="relative w-full h-full flex items-center justify-center">
            <img
              src={originalImage.dataUrl}
              alt="Original"
              className="max-w-full max-h-full object-contain"
            />
            <span className="absolute top-3 left-3 bg-slate-900/90 text-slate-200 text-xs px-2.5 py-1 rounded-md border border-slate-700">
              Original • {formatBytes(originalImage.originalSize)}
            </span>
          </div>
        ) : (
          /* Resized Mode */
          <div className="relative w-full h-full flex items-center justify-center">
            {result ? (
              <img
                src={result.dataUrl}
                alt="Resized Output"
                className="max-w-full max-h-full object-contain transition-all"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-500">
                <FileImage className="w-10 h-10 animate-pulse" />
                <span className="text-xs">Preparing preview...</span>
              </div>
            )}
          </div>
        )}

        {/* Expand / Fullscreen overlay button */}
        {result && (
          <button
            onClick={() => setIsFullscreen(true)}
            className="absolute bottom-3 right-3 p-2 bg-slate-900/80 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
            title="Full size view"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Comparison & Stats Cards */}
      {result && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Dimensions */}
          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block">Resolution</span>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mt-0.5 font-mono">
                <span>{originalImage.originalWidth}×{originalImage.originalHeight}</span>
                <ArrowRight className="w-3 h-3 text-slate-500" />
                <span className="text-cyan-400">{result.width}×{result.height}</span>
              </div>
            </div>
          </div>

          {/* File Size */}
          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block">File Size</span>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mt-0.5 font-mono">
                <span>{formatBytes(originalImage.originalSize)}</span>
                <ArrowRight className="w-3 h-3 text-slate-500" />
                <span className="text-emerald-400">{formatBytes(result.size)}</span>
              </div>
            </div>
            {savingsPercent > 0 && (
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  isSmaller
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}
              >
                {isSmaller ? `-${savingsPercent}%` : `+${savingsPercent}%`}
              </span>
            )}
          </div>

          {/* Speed / Format */}
          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block">Speed & Format</span>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 mt-0.5">
                <span className="uppercase text-indigo-400">
                  {result.format.replace('image/', '')}
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400 font-mono">{result.processingTimeMs} ms</span>
              </div>
            </div>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
        </div>
      )}

      {/* Main Download & Copy Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
        {/* Download Button */}
        <button
          onClick={onDownload}
          disabled={!result || isProcessing}
          className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-indigo-500/25 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          <span>Download Image</span>
          {result && (
            <span className="text-xs font-normal opacity-80 bg-black/20 px-2 py-0.5 rounded-md font-mono">
              ({formatBytes(result.size)})
            </span>
          )}
        </button>

        {/* Copy to Clipboard */}
        <button
          onClick={handleCopy}
          disabled={!result || isProcessing}
          className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs px-4 py-3.5 rounded-xl border border-slate-700 transition-colors disabled:opacity-50"
          title="Copy image directly to clipboard for easy pasting into documents or chat"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-cyan-400" />
              <span>Copy Image</span>
            </>
          )}
        </button>

        {/* Open in New Tab */}
        {result && (
          <a
            href={result.dataUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 flex items-center justify-center transition-colors"
            title="Open full size image in new browser tab"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isFullscreen && result && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-lg flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setIsFullscreen(false)}
        >
          <div className="relative max-w-5xl max-h-[90vh] flex flex-col items-center">
            <img
              src={result.dataUrl}
              alt="Fullscreen Preview"
              className="max-w-full max-h-[80vh] object-contain rounded-lg border border-slate-800 shadow-2xl"
            />
            <p className="text-xs text-slate-400 mt-3">
              {result.filename} • {formatDimensions(result.width, result.height)} • {formatBytes(result.size)} (Click anywhere to close)
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
