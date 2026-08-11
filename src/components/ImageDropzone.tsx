import React, { useRef, useState, useEffect } from 'react';
import { Upload, Image as ImageIcon, Clipboard, Sparkles, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { loadImageFromFile } from '../utils/imageUtils';
import { ImageFile } from '../types';

interface ImageDropzoneProps {
  onImageSelected: (image: ImageFile) => void;
  onLoadSample: (type: 'landscape' | 'portrait' | 'square') => void;
  onError: (msg: string) => void;
}

export const ImageDropzone: React.FC<ImageDropzoneProps> = ({
  onImageSelected,
  onLoadSample,
  onError,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      onError('Please select a valid image file (PNG, JPG, WebP, SVG, BMP, GIF).');
      return;
    }

    setIsLoading(true);
    try {
      const imgFile = await loadImageFromFile(file);
      onImageSelected(imgFile);
    } catch (err) {
      onError('Could not process this image file. It might be corrupted.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processFile(e.target.files[0]);
    }
  };

  // Clipboard paste listener
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const pastedFile = new File([blob], `pasted_image_${Date.now()}.png`, {
              type: blob.type || 'image/png',
            });
            await processFile(pastedFile);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4">
      {/* Upload Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative group cursor-pointer rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all duration-200 ${
          isDragging
            ? 'border-cyan-400 bg-cyan-950/30 scale-[1.01] shadow-2xl shadow-cyan-500/10'
            : 'border-slate-700 hover:border-slate-500 bg-slate-900/60 hover:bg-slate-900/90 shadow-xl'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileInput}
        />

        {/* Inner Content */}
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 shadow-xl shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                {isLoading ? (
                  <div className="w-8 h-8 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Upload className="w-9 h-9 text-cyan-400 group-hover:animate-bounce" />
                )}
              </div>
            </div>
            <span className="absolute -bottom-1 -right-1 bg-indigo-500 text-white p-1.5 rounded-lg text-xs shadow-md">
              <ImageIcon className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="space-y-1.5 max-w-md">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
              Drop your image here, or <span className="text-cyan-400 underline underline-offset-4">browse</span>
            </h2>
            <p className="text-sm text-slate-400">
              Supports PNG, JPG, WebP, GIF, SVG, and BMP. You can also paste directly with <kbd className="px-1.5 py-0.5 text-xs bg-slate-800 border border-slate-700 rounded text-slate-300">Ctrl+V</kbd>
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-500/25 active:scale-95 transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Select File</span>
            </button>

            <div className="inline-flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/80">
              <Clipboard className="w-3.5 h-3.5 text-cyan-400" />
              <span>Paste from Clipboard</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Sample Selector */}
      <div className="mt-6 bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Don't have an image ready? Try a sample photo:</span>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
          <button
            onClick={() => onLoadSample('landscape')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg border border-slate-700 transition-colors"
          >
            <span>🌄 Mountain (16:9)</span>
          </button>
          <button
            onClick={() => onLoadSample('portrait')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg border border-slate-700 transition-colors"
          >
            <span>🌆 Portrait (2:3)</span>
          </button>
          <button
            onClick={() => onLoadSample('square')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg border border-slate-700 transition-colors"
          >
            <span>🟩 Square (1:1)</span>
          </button>
        </div>
      </div>

      {/* Trust & Features Footer */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
        <div className="p-4 bg-slate-900/40 rounded-xl border border-slate-800/80 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-semibold text-slate-200">100% Private & Secure</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Your files never leave your browser. Zero server uploads.</p>
          </div>
        </div>
        <div className="p-4 bg-slate-900/40 rounded-xl border border-slate-800/80 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-semibold text-slate-200">High-Precision Canvas</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Multi-pass downscaling for crisp anti-aliased output.</p>
          </div>
        </div>
        <div className="p-4 bg-slate-900/40 rounded-xl border border-slate-800/80 flex items-start gap-3">
          <ArrowUpRight className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-semibold text-slate-200">Instant Export</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Export to WebP, PNG, or JPG with custom compression.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
