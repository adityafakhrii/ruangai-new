export interface CompressedWebpResult {
  blob: Blob;
  fileName: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

const MAX_WIDTH = 1600;
const MAX_HEIGHT = 1200;
const TARGET_MAX_BYTES = 350 * 1024;

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal membaca file gambar."));
    };
    img.src = objectUrl;
  });
}

function canvasToWebpBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Browser tidak mendukung konversi WebP."));
          return;
        }
        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });
}

/**
 * Compresses and converts an image file to WebP on the client before upload.
 * Caps dimensions at 1600x1200 and starts at 0.86 quality to preserve sharpness
 * while cutting file size drastically.
 */
export async function compressImageToWebp(
  file: File,
): Promise<CompressedWebpResult> {
  const img = await loadImageElement(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  const scale = Math.min(
    1,
    MAX_WIDTH / Math.max(1, srcWidth),
    MAX_HEIGHT / Math.max(1, srcHeight),
  );

  const targetWidth = Math.max(1, Math.round(srcWidth * scale));
  const targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Kanvas browser tidak tersedia untuk kompresi gambar.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let blob = await canvasToWebpBlob(canvas, 0.86);
  if (blob.size > TARGET_MAX_BYTES) {
    blob = await canvasToWebpBlob(canvas, 0.76);
  }

  const baseName = file.name.replace(/\.[^.]+$/, "") || "poster-event";
  const safeBase = baseName
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);

  return {
    blob,
    fileName: `${safeBase}.webp`,
    originalBytes: file.size,
    compressedBytes: blob.size,
    width: targetWidth,
    height: targetHeight,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
