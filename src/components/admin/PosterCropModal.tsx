"use client";

import { useEffect, useRef, useState } from "react";
import { Crop, Minus, Plus, RotateCcw, X } from "lucide-react";

interface PosterCropModalProps {
  file: File | null;
  onCancel: () => void;
  onConfirm: (croppedBlob: Blob, fileName: string, width: number, height: number) => void;
}

const TARGET_ASPECT = 16 / 9;
const OUTPUT_W = 1280;
const OUTPUT_H = 720;

export function PosterCropModal({
  file,
  onCancel,
  onConfirm,
}: PosterCropModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const dragStartRef = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (file && !dialog.open) {
      dialog.showModal();
    } else if (!file && dialog.open) {
      dialog.close();
    }
  }, [file]);

  useEffect(() => {
    if (!file) {
      setImageUrl(null);
      setNaturalSize(null);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      return;
    }

    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const img = new window.Image();
    img.onload = () => {
      imgRef.current = img;
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = url;

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  function getBaseRenderSize(stageW: number, stageH: number) {
    if (!naturalSize) return { w: stageW, h: stageH };
    const imgAspect = naturalSize.w / naturalSize.h;
    if (imgAspect > TARGET_ASPECT) {
      // Image is wider than 16:9 -> fit height
      return { w: stageH * imgAspect, h: stageH };
    }
    // Image is taller than 16:9 -> fit width
    return { w: stageW, h: stageW / imgAspect };
  }

  function clampOffset(nextX: number, nextY: number, currentZoom: number) {
    const stage = stageRef.current;
    if (!stage || !naturalSize) return { x: 0, y: 0 };
    const stageW = stage.clientWidth;
    const stageH = stage.clientHeight;
    const base = getBaseRenderSize(stageW, stageH);
    const scaledW = base.w * currentZoom;
    const scaledH = base.h * currentZoom;
    const maxX = Math.max(0, (scaledW - stageW) / 2);
    const maxY = Math.max(0, (scaledH - stageH) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, nextX)),
      y: Math.min(maxY, Math.max(-maxY, nextY)),
    };
  }

  function handleZoomChange(nextZoom: number) {
    const clampedZoom = Math.min(2.5, Math.max(1, Number(nextZoom.toFixed(2))));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      px: e.clientX,
      py: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.px;
    const dy = e.clientY - dragStartRef.current.py;
    setOffset(
      clampOffset(
        dragStartRef.current.ox + dx,
        dragStartRef.current.oy + dy,
        zoom,
      ),
    );
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    dragStartRef.current = null;
  }

  async function handleConfirmCrop() {
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img || !naturalSize || !file || processing) return;

    setProcessing(true);
    try {
      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;
      const base = getBaseRenderSize(stageW, stageH);
      const scaledW = base.w * zoom;
      const scaledH = base.h * zoom;

      // Top-left of image inside stage coordinates
      const imgLeft = (stageW - scaledW) / 2 + offset.x;
      const imgTop = (stageH - scaledH) / 2 + offset.y;

      // Map stage [0..stageW, 0..stageH] back into source image pixel coordinates
      const scaleX = naturalSize.w / scaledW;
      const scaleY = naturalSize.h / scaledH;
      const sx = Math.max(0, -imgLeft * scaleX);
      const sy = Math.max(0, -imgTop * scaleY);
      const sw = Math.min(naturalSize.w - sx, stageW * scaleX);
      const sh = Math.min(naturalSize.h - sy, stageH * scaleY);

      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_W;
      canvas.height = OUTPUT_H;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas tidak didukung browser.");

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, OUTPUT_W, OUTPUT_H);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Gagal membuat hasil crop."))),
          "image/webp",
          0.86,
        );
      });

      const baseName = file.name.replace(/\.[^.]+$/, "") || "poster";
      onConfirm(blob, `${baseName}.webp`, OUTPUT_W, OUTPUT_H);
    } finally {
      setProcessing(false);
    }
  }

  const stageW = stageRef.current?.clientWidth ?? 560;
  const stageH = stageRef.current?.clientHeight ?? 315;
  const base = getBaseRenderSize(stageW, stageH);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        if (!processing) onCancel();
      }}
      className="m-auto w-[min(640px,calc(100vw-2rem))] rounded-2xl border border-[#e6e3db] bg-pure-white p-0 shadow-[0_24px_60px_rgba(34,44,52,0.24)] backdrop:bg-charcoal-ink/50 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex items-center justify-between border-b border-whisper-border px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-soft-mist text-cerulean-deep">
            <Crop className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-charcoal-ink">
              Sesuaikan crop poster (16:9)
            </h2>
            <p className="text-xs text-slate-body">
              Geser gambar dan atur zoom agar bagian terpenting poster pas di bingkai 16:9.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={processing}
          onClick={onCancel}
          aria-label="Tutup jendela crop"
          className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="p-6">
        {/* 16:9 Interactive Crop Viewport */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative aspect-[16/9] w-full select-none overflow-hidden rounded-xl border-2 border-cerulean-deep bg-[#1c2329] touch-none ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {imageUrl && naturalSize ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Preview crop poster"
              draggable={false}
              style={{
                width: `${base.w * zoom}px`,
                height: `${base.h * zoom}px`,
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
              }}
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none select-none"
            />
          ) : null}

          {/* Subtle Rule-of-Thirds Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
          >
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="border border-pure-white/20" />
            ))}
          </div>
        </div>

        {/* Zoom & Reset Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleZoomChange(zoom - 0.15)}
              disabled={zoom <= 1}
              aria-label="Perkecil zoom"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#dce1e7] bg-pure-white text-charcoal-ink hover:border-cerulean-sky disabled:opacity-45"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-[54px] text-center tabular-nums text-xs font-semibold text-charcoal-ink">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoomChange(zoom + 0.15)}
              disabled={zoom >= 2.5}
              aria-label="Perbesar zoom"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#dce1e7] bg-pure-white text-charcoal-ink hover:border-cerulean-sky disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
              className="ml-1 inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#dce1e7] bg-pure-white px-3 text-xs font-semibold text-slate-body hover:text-charcoal-ink"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {naturalSize ? (
            <span className="tabular-nums text-xs text-slate-body">
              Asli: {naturalSize.w}×{naturalSize.h} → Output: 1280×720 (16:9)
            </span>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-whisper-border pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={processing}
            onClick={onCancel}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-[#dcdfe4] bg-pure-white px-5 py-2 text-sm font-semibold text-charcoal-ink hover:bg-warm-alabaster"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={processing || !naturalSize}
            onClick={handleConfirmCrop}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-vibrant-tangerine px-6 py-2 text-sm font-semibold text-pure-white transition-colors hover:bg-tangerine-deep disabled:opacity-65"
          >
            <Crop className="h-4 w-4" aria-hidden="true" />
            <span>
              {processing ? "Memproses crop..." : "Terapkan crop & unggah"}
            </span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
