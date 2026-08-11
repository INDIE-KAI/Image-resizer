export type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';
export type FitMode = 'contain' | 'cover' | 'stretch';
export type SmoothingQuality = 'high' | 'medium' | 'low';

export interface ImageFile {
  id: string;
  file: File;
  name: string;
  dataUrl: string;
  originalWidth: number;
  originalHeight: number;
  originalSize: number; // in bytes
  type: string; // e.g. "image/png"
  aspectRatio: number;
}

export interface ResizeSettings {
  width: number;
  height: number;
  maintainAspectRatio: boolean;
  percentage: number; // 1 to 500
  format: OutputFormat;
  quality: number; // 0.05 to 1.0
  fitMode: FitMode;
  rotation: number; // 0, 90, 180, 270
  flipH: boolean;
  flipV: boolean;
  smoothingQuality: SmoothingQuality;
  targetMaxKb?: number; // target max file size in KB if enabled
}

export interface DimensionPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  category: 'social' | 'web' | 'print' | 'standard';
  description?: string;
}

export interface ResizedResult {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  size: number; // bytes
  format: OutputFormat;
  filename: string;
  processingTimeMs: number;
}
