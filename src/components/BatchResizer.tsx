import React, { useState } from 'react';
import { Layers, Download, Trash2, CheckCircle2, Sparkles, FileImage } from 'lucide-react';
import { DimensionPreset, ImageFile, ResizeSettings, ResizedResult } from '../types';
import { formatBytes, resizeImage } from '../utils/imageUtils';

interface BatchResizerProps {
  batchImages: ImageFile[];
  settings: ResizeSettings;
  onRemoveImage: (id: string) => void;
  onClearBatch: () => void;
  onSelectMain: (image: ImageFile) => void;
}

export const BatchResizer: React.FC<BatchResizerProps> = ({
  batchImages,
  settings,
  onRemoveImage,
  onClearBatch,
  onSelectMain,
}) => {
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);
  const [processedResults, setProcessedResults] = useState<Record<string, ResizedResult>>({});

  const handleProcessAll = async () => {
    setIsProcessingBatch(true);
    const results: Record<string, ResizedResult> = {};

    for (const img of batchImages) {
      try {
        // Compute width & height maintaining aspect ratio if needed
        let targetW = settings.width;
        let targetH = settings.height;

        if (settings.maintainAspectRatio && img.aspectRatio > 0) {
          targetW = settings.width;
          targetH = Math.round(settings.width / img.aspectRatio);
        }

        const res = await resizeImage(img, {
          ...settings,
          width: targetW,
          height: targetH,
        });

        results[img.id] = res;
      } catch (err) {
        console.error('Batch error for', img.name, err);
      }
    }

    setProcessedResults(results);
    setIsProcessingBatch(false);
  };

  const handleDownloadSingle = (res: ResizedResult) => {
    const a = document.createElement('a');
    a.href = res.dataUrl;
    a.download = res.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadAll = async () => {
    for (const img of batchImages) {
      const res = processedResults[img.id];
      if (res) {
        handleDownloadSingle(res);
        // Small delay between downloads so browser doesn't block popup
        await new Promise((r) => setTimeout(r, 200));
      }
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4 my-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-slate-100 text-base">
            Batch Resizer Queue ({batchImages.length} images)
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleProcessAll}
            disabled={isProcessingBatch}
            className="flex items-center gap-1.5 text-xs bg-cyan-600 hover:bg-cyan-500 text-white font-medium px-3 py-1.5 rounded-lg shadow transition-colors disabled:opacity-50"
          >
            {isProcessingBatch ? (
              <span className="animate-spin">⏳</span>
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>Process All</span>
          </button>
          <button
            onClick={onClearBatch}
            className="text-xs text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800"
            title="Clear Queue"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Image list */}
      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
        {batchImages.map((img) => {
          const res = processedResults[img.id];
          return (
            <div
              key={img.id}
              className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 gap-3"
            >
              <div
                className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                onClick={() => onSelectMain(img)}
              >
                <img
                  src={img.dataUrl}
                  alt={img.name}
                  className="w-10 h-10 object-cover rounded-lg border border-slate-700 bg-slate-900"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-200 truncate">{img.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {img.originalWidth}×{img.originalHeight} px • {formatBytes(img.originalSize)}
                  </p>
                </div>
              </div>

              {/* Status or Download */}
              <div className="flex items-center gap-2 shrink-0">
                {res ? (
                  <button
                    onClick={() => handleDownloadSingle(res)}
                    className="flex items-center gap-1 text-xs bg-emerald-950 text-emerald-400 border border-emerald-800 px-2.5 py-1 rounded-lg hover:bg-emerald-900 transition-colors font-medium"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{formatBytes(res.size)}</span>
                  </button>
                ) : (
                  <span className="text-[10px] text-slate-500 bg-slate-900 px-2 py-1 rounded">
                    Ready
                  </span>
                )}

                <button
                  onClick={() => onRemoveImage(img.id)}
                  className="text-slate-500 hover:text-red-400 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Download All Footer */}
      {Object.keys(processedResults).length > 0 && (
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleDownloadAll}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl shadow-lg transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download All Resized Files</span>
          </button>
        </div>
      )}
    </div>
  );
};
