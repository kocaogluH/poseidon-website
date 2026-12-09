import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { PhotoItem } from '../types/ekspertiz';
import {
  ArrowUpRight,
  Circle,
  PenTool,
  RotateCcw,
  Save,
  Trash2,
  Type,
  X,
} from 'lucide-react';

type ToolType = 'ellipse' | 'arrow' | 'pen' | 'text';
type AnnotationColor = '#ef4444' | '#2563eb' | '#eab308';

interface Point {
  x: number;
  y: number;
}

type AnnotationShape =
  | {
      type: 'ellipse';
      color: AnnotationColor;
      width: number;
      start: Point;
      end: Point;
    }
  | {
      type: 'arrow';
      color: AnnotationColor;
      width: number;
      start: Point;
      end: Point;
    }
  | {
      type: 'pen';
      color: AnnotationColor;
      width: number;
      points: Point[];
    }
  | {
      type: 'text';
      color: AnnotationColor;
      width: number;
      pos: Point;
      text: string;
    };

interface PhotoAnnotationModalProps {
  photo: PhotoItem | null;
  onClose: () => void;
  onSave: (annotatedDataUrl: string) => void;
}

const COLORS: { hex: AnnotationColor; label: string }[] = [
  { hex: '#ef4444', label: 'Kırmızı' },
  { hex: '#2563eb', label: 'Mavi' },
  { hex: '#eab308', label: 'Sarı' },
];

const WIDTHS = [2, 4, 7, 10];

export const PhotoAnnotationModal: React.FC<PhotoAnnotationModalProps> = ({
  photo,
  onClose,
  onSave,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [tool, setTool] = useState<ToolType>('ellipse');
  const [color, setColor] = useState<AnnotationColor>('#ef4444');
  const [lineWidth, setLineWidth] = useState<number>(4);
  const [shapes, setShapes] = useState<AnnotationShape[]>([]);
  const [draftShape, setDraftShape] = useState<AnnotationShape | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const [pendingTextPos, setPendingTextPos] = useState<Point | null>(null);
  const [pendingTextValue, setPendingTextValue] = useState('');

  // Load original image onto canvas
  useEffect(() => {
    if (!photo) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = img.naturalWidth || 960;
        canvas.height = img.naturalHeight || 640;
      }
      setImageLoaded(true);
    };
    img.src = photo.dataUrl;
  }, [photo]);

  const drawShape = (
    ctx: CanvasRenderingContext2D,
    shape: AnnotationShape,
    scaleFactor: number
  ) => {
    const strokeW = Math.max(2, shape.width * scaleFactor);
    ctx.strokeStyle = shape.color;
    ctx.fillStyle = shape.color;
    ctx.lineWidth = strokeW;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (shape.type === 'ellipse') {
      const cx = (shape.start.x + shape.end.x) / 2;
      const cy = (shape.start.y + shape.end.y) / 2;
      const rx = Math.abs(shape.end.x - shape.start.x) / 2;
      const ry = Math.abs(shape.end.y - shape.start.y) / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape.type === 'arrow') {
      const { start, end } = shape;
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const angle = Math.atan2(dy, dx);
      const headLen = Math.max(14, strokeW * 4);

      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(
        end.x - headLen * Math.cos(angle - Math.PI / 6),
        end.y - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        end.x - headLen * Math.cos(angle + Math.PI / 6),
        end.y - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();
    } else if (shape.type === 'pen') {
      if (shape.points.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(shape.points[0].x, shape.points[0].y);
      for (let i = 1; i < shape.points.length; i++) {
        ctx.lineTo(shape.points[i].x, shape.points[i].y);
      }
      ctx.stroke();
    } else if (shape.type === 'text') {
      const fontSize = Math.max(18, shape.width * 5 * scaleFactor);
      ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
      const metrics = ctx.measureText(shape.text);
      const padX = fontSize * 0.45;
      const padY = fontSize * 0.35;
      const boxW = metrics.width + padX * 2;
      const boxH = fontSize + padY * 2;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.beginPath();
      ctx.roundRect(shape.pos.x, shape.pos.y - fontSize, boxW, boxH, 6 * scaleFactor);
      ctx.fill();

      ctx.strokeStyle = shape.color;
      ctx.lineWidth = Math.max(2, 2 * scaleFactor);
      ctx.stroke();

      ctx.fillStyle = shape.color === '#eab308' ? '#fde047' : '#ffffff';
      ctx.fillText(shape.text, shape.pos.x + padX, shape.pos.y + padY * 0.3);
    }
  };

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const scaleFactor = Math.max(1, canvas.width / 900);
    for (const s of shapes) {
      drawShape(ctx, s, scaleFactor);
    }
    if (draftShape) {
      drawShape(ctx, draftShape, scaleFactor);
    }
  }, [shapes, draftShape, imageLoaded]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  if (!photo) return null;

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!imageLoaded) return;
    const pt = getCanvasPoint(e);

    if (tool === 'text') {
      setPendingTextPos(pt);
      setPendingTextValue('');
      return;
    }

    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);

    if (tool === 'pen') {
      setDraftShape({ type: 'pen', color, width: lineWidth, points: [pt] });
    } else if (tool === 'ellipse') {
      setDraftShape({ type: 'ellipse', color, width: lineWidth, start: pt, end: pt });
    } else if (tool === 'arrow') {
      setDraftShape({ type: 'arrow', color, width: lineWidth, start: pt, end: pt });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draftShape) return;
    const pt = getCanvasPoint(e);
    if (draftShape.type === 'pen') {
      setDraftShape({ ...draftShape, points: [...draftShape.points, pt] });
    } else if (draftShape.type === 'ellipse' || draftShape.type === 'arrow') {
      setDraftShape({ ...draftShape, end: pt });
    }
  };

  const handlePointerUp = () => {
    if (!draftShape) return;
    setShapes((prev) => [...prev, draftShape]);
    setDraftShape(null);
  };

  const commitText = () => {
    if (pendingTextPos && pendingTextValue.trim()) {
      setShapes((prev) => [
        ...prev,
        {
          type: 'text',
          color,
          width: lineWidth,
          pos: pendingTextPos,
          text: pendingTextValue.trim(),
        },
      ]);
    }
    setPendingTextPos(null);
    setPendingTextValue('');
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    onSave(dataUrl);
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs">
      <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ellipse' as ToolType, label: 'Daire / Elips', icon: <Circle className="h-4 w-4" /> },
              { id: 'arrow' as ToolType, label: 'Ok', icon: <ArrowUpRight className="h-4 w-4" /> },
              { id: 'pen' as ToolType, label: 'Serbest Kalem', icon: <PenTool className="h-4 w-4" /> },
              { id: 'text' as ToolType, label: 'Metin Kutusu', icon: <Type className="h-4 w-4" /> },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTool(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  tool === t.id
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}

            <div className="mx-1 h-5 w-px bg-slate-700" />

            {/* Colors */}
            <div className="flex items-center gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  onClick={() => setColor(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`h-6 w-6 rounded-full border-2 transition ${
                    color === c.hex ? 'scale-110 border-white ring-2 ring-white/40' : 'border-slate-700'
                  }`}
                />
              ))}
            </div>

            <div className="mx-1 h-5 w-px bg-slate-700" />

            {/* Thickness */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-semibold text-slate-400">Kalınlık:</span>
              {WIDTHS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setLineWidth(w)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                    lineWidth === w
                      ? 'bg-slate-100 text-slate-900'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {w}px
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={shapes.length === 0}
              onClick={() => setShapes((prev) => prev.slice(0, -1))}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Geri Al
            </button>
            <button
              type="button"
              disabled={shapes.length === 0}
              onClick={() => setShapes([])}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-slate-700 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hepsini Sil
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700"
            >
              <Save className="h-3.5 w-3.5" />
              İşaretli Kopyayı Kaydet
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Text Prompt Bar */}
        {pendingTextPos && (
          <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-800/80 px-4 py-2">
            <span className="text-xs font-bold text-orange-400">Metin Ekle:</span>
            <input
              type="text"
              autoFocus
              value={pendingTextValue}
              onChange={(e) => setPendingTextValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitText();
                if (e.key === 'Escape') setPendingTextPos(null);
              }}
              placeholder="Notunuzu yazın ve Enter'a basın..."
              className="flex-1 rounded-lg border border-slate-600 bg-slate-900 px-3 py-1 text-xs text-white focus:border-orange-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={commitText}
              className="rounded-lg bg-orange-600 px-3 py-1 text-xs font-bold text-white hover:bg-orange-700"
            >
              Ekle
            </button>
            <button
              type="button"
              onClick={() => setPendingTextPos(null)}
              className="rounded-lg bg-slate-700 px-2.5 py-1 text-xs text-slate-300"
            >
              İptal
            </button>
          </div>
        )}

        {/* Canvas Area */}
        <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-950 p-4">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="max-h-[74vh] max-w-full cursor-crosshair rounded-lg border border-slate-700 object-contain shadow-lg touch-none"
          />
        </div>
      </div>
    </div>
  );
};
