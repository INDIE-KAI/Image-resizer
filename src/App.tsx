import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DimensionPreset, ImageFile, ResizeSettings, ResizedResult } from './types';
import {
  createSampleImage,
  formatBytes,
  POPULAR_PRESETS,
  resizeImage,
} from './utils/imageUtils';
import { Navbar } from './components/Navbar';
import { ImageDropzone } from './components/ImageDropzone';
import { ControlPanel } from './components/ControlPanel';
import { PreviewSection } from './components/PreviewSection';
import { BatchResizer } from './components/BatchResizer';
import { AlertCircle, X, Sparkles, RefreshCw, Download, Zap } from 'lucide-react';

export default function App() {
  const [activeImage, setActiveImage] = useState<ImageFile | null>(null);
  const [batchImages, setBatchImages] = useState<ImageFile[]>([]);
  const [resizedResult, setResizedResult] = useState<ResizedResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Resize Settings State
  const [settings, setSettings] = useState<ResizeSettings>({
    width: 800,
    height: 600,
    maintainAspectRatio: true,
    percentage: 100,
    format: 'image/jpeg',
    quality: 0.9,
    fitMode: 'stretch',
    rotation: 0,
    flipH: false,
    flipV: false,
    smoothingQuality: 'high',
  });

  // Ref to track debounce timer
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Set active image and initialize settings to original dimensions
  const handleSelectImage = useCallback((img: ImageFile) => {
    setActiveImage(img);
    setErrorMessage(null);

    // Default to 80% or original dimensions if small
    const initW = img.originalWidth;
    const initH = img.originalHeight;

    // Default format to original mime type if JPEG/PNG/WebP, else JPEG
    let fmt: ResizeSettings['format'] = 'image/jpeg';
    if (img.type === 'image/png') fmt = 'image/png';
    else if (img.type === 'image/webp') fmt = 'image/webp';

    setSettings({
      width: initW,
      height: initH,
      maintainAspectRatio: true,
      percentage: 100,
      format: fmt,
      quality: 0.9,
      fitMode: 'stretch',
      rotation: 0,
      flipH: false,
      flipV: false,
      smoothingQuality: 'high',
    });
  }, []);

  // Load sample image
  const handleLoadSample = useCallback(
    (type: 'landscape' | 'portrait' | 'square') => {
      const sample = createSampleImage(type);
      handleSelectImage(sample);
    },
    [handleSelectImage]
  );

  // Live rendering trigger on activeImage or settings changes
  useEffect(() => {
    if (!activeImage) {
      setResizedResult(null);
      return;
    }

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    setIsProcessing(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        const res = await resizeImage(activeImage, settings);
        setResizedResult(res);
        setErrorMessage(null);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Failed to resize image.');
      } finally {
        setIsProcessing(false);
      }
    }, 80); // Fast 80ms render debounce

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [activeImage, settings]);

  // Update Partial Settings
  const handleUpdateSettings = (newSettings: Partial<ResizeSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // Quick Percentage Scale
  const handleScalePercentage = (pct: number) => {
    if (!activeImage) return;
    const newW = Math.max(1, Math.round((activeImage.originalWidth * pct) / 100));
    const newH = Math.max(1, Math.round((activeImage.originalHeight * pct) / 100));
    setSettings((prev) => ({
      ...prev,
      width: newW,
      height: newH,
      percentage: pct,
      maintainAspectRatio: true,
    }));
  };

  // Apply Dimension Preset
  const handleApplyPreset = (preset: DimensionPreset) => {
    setSettings((prev) => ({
      ...prev,
      width: preset.width,
      height: preset.height,
      maintainAspectRatio: false, // Presets explicitly specify target width & height
    }));
  };

  // Download Resized Result
  const handleDownload = () => {
    if (!resizedResult) return;
    const a = document.createElement('a');
    a.href = resizedResult.dataUrl;
    a.download = resizedResult.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Copy Resized Image to Clipboard
  const handleCopyClipboard = async (): Promise<boolean> => {
    if (!resizedResult) return false;

    try {
      // Browsers best support copying image/png to clipboard
      let blobToCopy = resizedResult.blob;

      if (resizedResult.format !== 'image/png') {
        // Convert to PNG on offscreen canvas for clipboard compatibility
        const img = new Image();
        img.src = resizedResult.dataUrl;
        await new Promise((r) => (img.onload = r));

        const canvas = document.createElement('canvas');
        canvas.width = resizedResult.width;
        canvas.height = resizedResult.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          blobToCopy = await new Promise<Blob>((resolve) =>
            canvas.toBlob((b) => resolve(b!), 'image/png')
          );
        }
      }

      const item = new ClipboardItem({ 'image/png': blobToCopy });
      await navigator.clipboard.write([item]);
      return true;
    } catch (err) {
      console.error('Clipboard copy failed:', err);
      setErrorMessage('Browser blocked copying image to clipboard directly.');
      return false;
    }
  };

  // Reset Application State
  const handleReset = () => {
    setActiveImage(null);
    setResizedResult(null);
    setBatchImages([]);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-cyan-500 selection:text-slate-950 flex flex-col">
      {/* Top Navigation */}
      <Navbar
        hasImage={!!activeImage}
        onReset={handleReset}
        onLoadSample={handleLoadSample}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Error Toast */}
        {errorMessage && (
          <div className="mb-6 bg-red-950/80 border border-red-800 text-red-200 px-4 py-3 rounded-xl flex items-center justify-between text-xs sm:text-sm animate-fade-in shadow-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-red-400 hover:text-red-200 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Workflow State 1: Dropzone (No image active) */}
        {!activeImage ? (
          <ImageDropzone
            onImageSelected={handleSelectImage}
            onLoadSample={handleLoadSample}
            onError={(msg) => setErrorMessage(msg)}
          />
        ) : (
          /* Workflow State 2: Main Workspace (Controls + Live Preview) */
          <div className="space-y-6">
            {/* Quick Banner bar displaying current file stats */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 truncate">
                <span className="font-semibold text-slate-200 truncate">{activeImage.name}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 font-mono">
                  {activeImage.originalWidth} × {activeImage.originalHeight} px
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 font-mono">
                  {formatBytes(activeImage.originalSize)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleReset}
                  className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 hover:underline"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Choose Another Image</span>
                </button>
              </div>
            </div>

            {/* Main Responsive Grid: Controls on left, Live Preview on right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Resize Settings (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                <ControlPanel
                  imageFile={activeImage}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onApplyPreset={handleApplyPreset}
                  onScalePercentage={handleScalePercentage}
                />
              </div>

              {/* Right Column: Live Preview & Download (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                <PreviewSection
                  originalImage={activeImage}
                  result={resizedResult}
                  isProcessing={isProcessing}
                  onDownload={handleDownload}
                  onCopyClipboard={handleCopyClipboard}
                />
              </div>
            </div>

            {/* Batch Queue if multiple files added */}
            {batchImages.length > 0 && (
              <BatchResizer
                batchImages={batchImages}
                settings={settings}
                onRemoveImage={(id) =>
                  setBatchImages((prev) => prev.filter((item) => item.id !== id))
                }
                onClearBatch={() => setBatchImages([])}
                onSelectMain={(img) => setActiveImage(img)}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© Image Resizer • Browser-based client-side image editor</p>
          <p className="flex items-center gap-1 text-slate-400">
            <Zap className="w-3 h-3 text-cyan-400" /> Fast HTML5 Canvas engine
          </p>
        </div>
      </footer>
    </div>
  );
}
