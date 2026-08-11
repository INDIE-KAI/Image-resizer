import { DimensionPreset, ImageFile, ResizeSettings, ResizedResult } from '../types';

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function formatDimensions(width: number, height: number): string {
  return `${Math.round(width)} × ${Math.round(height)} px`;
}

export function calculateAspectRatioFit(
  srcWidth: number,
  srcHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  const ratio = Math.min(maxWidth / srcWidth, maxHeight / srcHeight);
  return {
    width: Math.round(srcWidth * ratio),
    height: Math.round(srcHeight * ratio),
  };
}

export async function loadImageFromFile(file: File): Promise<ImageFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        resolve({
          id: Math.random().toString(36).substring(2, 9),
          file,
          name: file.name,
          dataUrl,
          originalWidth: img.naturalWidth,
          originalHeight: img.naturalHeight,
          originalSize: file.size,
          type: file.type || 'image/png',
          aspectRatio: img.naturalWidth / img.naturalHeight,
        });
      };
      img.onerror = () => reject(new Error('Failed to load image file.'));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

export async function resizeImage(
  imageFile: ImageFile,
  settings: ResizeSettings
): Promise<ResizedResult> {
  const startTime = performance.now();

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = async () => {
      try {
        const targetWidth = Math.max(1, Math.round(settings.width));
        const targetHeight = Math.max(1, Math.round(settings.height));

        // Create main canvas for final target size
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: false });

        if (!ctx) {
          reject(new Error('Canvas 2D context not supported'));
          return;
        }

        // Configure smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = settings.smoothingQuality;

        // Create a intermediate offscreen element for rotation & flipping
        const rotation = settings.rotation % 360;
        const isRotated90 = rotation === 90 || rotation === 270;

        let sourceWidth = img.naturalWidth;
        let sourceHeight = img.naturalHeight;

        // Set up transformation canvas if rotated or flipped
        const transformCanvas = document.createElement('canvas');
        if (isRotated90) {
          transformCanvas.width = sourceHeight;
          transformCanvas.height = sourceWidth;
        } else {
          transformCanvas.width = sourceWidth;
          transformCanvas.height = sourceHeight;
        }

        const tCtx = transformCanvas.getContext('2d');
        if (tCtx) {
          tCtx.imageSmoothingEnabled = true;
          tCtx.imageSmoothingQuality = settings.smoothingQuality;

          tCtx.save();
          // Translate to center
          tCtx.translate(transformCanvas.width / 2, transformCanvas.height / 2);
          // Rotate
          tCtx.rotate((rotation * Math.PI) / 180);
          // Scale for flipping
          tCtx.scale(settings.flipH ? -1 : 1, settings.flipV ? -1 : 1);
          // Draw image centered
          tCtx.drawImage(
            img,
            -sourceWidth / 2,
            -sourceHeight / 2,
            sourceWidth,
            sourceHeight
          );
          tCtx.restore();
        }

        // Source dimensions after orientation transformation
        const rotatedSourceWidth = transformCanvas.width;
        const rotatedSourceHeight = transformCanvas.height;

        // Multi-step high quality downscaling if scaling down significantly (> 50%)
        let stepSource: HTMLCanvasElement = transformCanvas;
        let curW = rotatedSourceWidth;
        let curH = rotatedSourceHeight;

        if (
          settings.smoothingQuality === 'high' &&
          (curW > targetWidth * 2 || curH > targetHeight * 2)
        ) {
          // Halve dimensions progressively until near target
          while (curW / 2 >= targetWidth && curH / 2 >= targetHeight) {
            const nextW = Math.floor(curW / 2);
            const nextH = Math.floor(curH / 2);
            const stepCanvas = document.createElement('canvas');
            stepCanvas.width = nextW;
            stepCanvas.height = nextH;
            const stepCtx = stepCanvas.getContext('2d');
            if (stepCtx) {
              stepCtx.imageSmoothingEnabled = true;
              stepCtx.imageSmoothingQuality = 'high';
              stepCtx.drawImage(stepSource, 0, 0, curW, curH, 0, 0, nextW, nextH);
            }
            stepSource = stepCanvas;
            curW = nextW;
            curH = nextH;
          }
        }

        // Draw onto destination canvas according to fitMode
        ctx.clearRect(0, 0, targetWidth, targetHeight);

        if (settings.fitMode === 'stretch') {
          ctx.drawImage(stepSource, 0, 0, curW, curH, 0, 0, targetWidth, targetHeight);
        } else if (settings.fitMode === 'contain') {
          // Fill background with transparent or white if needed
          const scale = Math.min(targetWidth / curW, targetHeight / curH);
          const drawW = Math.round(curW * scale);
          const drawH = Math.round(curH * scale);
          const dx = Math.round((targetWidth - drawW) / 2);
          const dy = Math.round((targetHeight - drawH) / 2);
          ctx.drawImage(stepSource, 0, 0, curW, curH, dx, dy, drawW, drawH);
        } else if (settings.fitMode === 'cover') {
          const scale = Math.max(targetWidth / curW, targetHeight / curH);
          const drawW = Math.round(curW * scale);
          const drawH = Math.round(curH * scale);
          const dx = Math.round((targetWidth - drawW) / 2);
          const dy = Math.round((targetHeight - drawH) / 2);
          ctx.drawImage(stepSource, 0, 0, curW, curH, dx, dy, drawW, drawH);
        }

        // Export blob
        const outputFormat = settings.format;
        const quality = settings.quality;

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to generate image blob'));
              return;
            }

            const dataUrl = URL.createObjectURL(blob);
            const ext =
              outputFormat === 'image/jpeg'
                ? 'jpg'
                : outputFormat === 'image/webp'
                ? 'webp'
                : 'png';

            // Generate clean filename: name_800x600.jpg
            const baseName = imageFile.name.replace(/\.[^/.]+$/, '');
            const filename = `${baseName}_${targetWidth}x${targetHeight}.${ext}`;
            const endTime = performance.now();

            resolve({
              blob,
              dataUrl,
              width: targetWidth,
              height: targetHeight,
              size: blob.size,
              format: outputFormat,
              filename,
              processingTimeMs: Math.round(endTime - startTime),
            });
          },
          outputFormat,
          quality
        );
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => reject(new Error('Failed to load image for rendering'));
    img.src = imageFile.dataUrl;
  });
}

// Preset library
export const POPULAR_PRESETS: DimensionPreset[] = [
  // Social Media
  { id: 'insta-post', label: 'Instagram Post (1:1)', width: 1080, height: 1080, category: 'social', description: 'Square 1080x1080' },
  { id: 'insta-story', label: 'Instagram Story / Reel', width: 1080, height: 1920, category: 'social', description: 'Vertical 1080x1920' },
  { id: 'insta-landscape', label: 'Instagram Landscape', width: 1080, height: 566, category: 'social', description: 'Landscape 1080x566' },
  { id: 'yt-thumb', label: 'YouTube Thumbnail', width: 1280, height: 720, category: 'social', description: 'HD 16:9 (1280x720)' },
  { id: 'yt-banner', label: 'YouTube Banner', width: 2560, height: 1440, category: 'social', description: '2560x1440' },
  { id: 'fb-cover', label: 'Facebook Cover', width: 820, height: 312, category: 'social', description: '820x312' },
  { id: 'twitter-header', label: 'X / Twitter Header', width: 1500, height: 500, category: 'social', description: '1500x500' },
  { id: 'linkedin-banner', label: 'LinkedIn Cover', width: 1584, height: 396, category: 'social', description: '1584x396' },

  // Standard Web & Tech
  { id: 'hd-1080p', label: 'Full HD (1080p)', width: 1920, height: 1080, category: 'standard', description: '1920x1080 (16:9)' },
  { id: 'hd-720p', label: 'HD (720p)', width: 1280, height: 720, category: 'standard', description: '1280x720 (16:9)' },
  { id: 'web-banner', label: 'Web Hero Banner', width: 1200, height: 630, category: 'web', description: 'OG Image 1200x630' },
  { id: 'web-medium', label: 'Web Medium Photo', width: 800, height: 600, category: 'web', description: '4:3 (800x600)' },
  { id: 'web-thumb', label: 'Web Thumbnail', width: 400, height: 300, category: 'web', description: '4:3 (400x300)' },
  { id: 'avatar-large', label: 'Profile / Avatar', width: 512, height: 512, category: 'web', description: 'Square 512x512' },
  { id: 'favicon-512', label: 'App Icon / Favicon', width: 192, height: 192, category: 'web', description: '192x192' },

  // Document & Passport
  { id: 'passport-us', label: 'Passport Photo (2x2")', width: 600, height: 600, category: 'print', description: 'Square 600x600 at 300dpi' },
  { id: 'email-header', label: 'Email Newsletter Header', width: 600, height: 200, category: 'web', description: '600x200' },
];

// Helper to create high-quality demo sample images dynamically via SVG canvas data URL
export function createSampleImage(type: 'landscape' | 'portrait' | 'square'): ImageFile {
  const canvas = document.createElement('canvas');
  let width = 1920;
  let height = 1080;
  let label = 'Sample Mountain Landscape';

  if (type === 'portrait') {
    width = 1080;
    height = 1620;
    label = 'Sample Portrait Photo';
  } else if (type === 'square') {
    width = 1200;
    height = 1200;
    label = 'Sample Square Graphic';
  }

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Beautiful gradient background
    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (type === 'landscape') {
      grad.addColorStop(0, '#1e293b');
      grad.addColorStop(0.5, '#3b82f6');
      grad.addColorStop(1, '#93c5fd');
    } else if (type === 'portrait') {
      grad.addColorStop(0, '#311042');
      grad.addColorStop(0.5, '#7c3aed');
      grad.addColorStop(1, '#f472b6');
    } else {
      grad.addColorStop(0, '#064e3b');
      grad.addColorStop(0.5, '#10b981');
      grad.addColorStop(1, '#a7f3d0');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Decorative shapes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.arc(width * 0.7, height * 0.3, width * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(width * 0.3, height * 0.75, width * 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Text Overlay
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(width * 0.045)}px sans-serif`;
    ctx.fillText(`${label}`, width / 2, height / 2 - width * 0.02);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = `${Math.round(width * 0.025)}px sans-serif`;
    ctx.fillText(`Original Dimensions: ${width} × ${height} px`, width / 2, height / 2 + width * 0.04);
  }

  const dataUrl = canvas.toDataURL('image/png');
  // Estimate size ~400KB
  const estimatedBytes = Math.round((dataUrl.length * 3) / 4);

  return {
    id: `sample-${type}-${Date.now()}`,
    file: new File([], `${label.toLowerCase().replace(/\s+/g, '_')}.png`, { type: 'image/png' }),
    name: `${type}_sample_${width}x${height}.png`,
    dataUrl,
    originalWidth: width,
    originalHeight: height,
    originalSize: estimatedBytes,
    type: 'image/png',
    aspectRatio: width / height,
  };
}
