import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, Trash2, Undo2, X } from 'lucide-react';

interface DrawingCanvasModalProps {
  initialImage?: string;
  onSave: (dataUrl: string) => void;
  onClose: () => void;
}

const PALETA_CLINICA = [
  { name: 'Carbón', hex: '#1E293B' },
  { name: 'Verde azulado', hex: '#0D9488' },
  { name: 'Ámbar', hex: '#D97706' },
  { name: 'Terracota', hex: '#DC2626' },
  { name: 'Azul profundo', hex: '#2563EB' },
  { name: 'Salvia', hex: '#15803D' },
  { name: 'Violeta suave', hex: '#7C3AED' },
  { name: 'Ocre tierra', hex: '#92400E' },
];

const GROSORES = [
  { label: 'Fino', size: 3 },
  { label: 'Medio', size: 7 },
  { label: 'Grueso', size: 14 },
];

export const DrawingCanvasModal: React.FC<DrawingCanvasModalProps> = ({
  initialImage,
  onSave,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [color, setColor] = useState('#0D9488');
  const [isEraser, setIsEraser] = useState(false);
  const [lineWidth, setLineWidth] = useState(7);
  const [history, setHistory] = useState<string[]>([]);

  const initWhiteCanvas = (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    initWhiteCanvas(canvas);

    if (initialImage) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        initWhiteCanvas(canvas);
        const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
        setHistory([canvas.toDataURL('image/png')]);
      };
      img.onerror = () => {
        setHistory([canvas.toDataURL('image/png')]);
      };
      img.src = initialImage;
    } else {
      setHistory([canvas.toDataURL('image/png')]);
    }
  }, [initialImage]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.fillStyle = isEraser ? '#FFFFFF' : color;
    const radius = (isEraser ? lineWidth * 2.2 : lineWidth) / 2;
    ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const last = lastPointRef.current;
    if (!canvas || !last) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);

    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = isEraser ? '#FFFFFF' : color;
    ctx.lineWidth = isEraser ? lineWidth * 2.2 : lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const finishStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const snapshot = canvas.toDataURL('image/png');
    setHistory((prev) => [...prev.slice(-19), snapshot]);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || history.length <= 1) return;
    const nextHistory = history.slice(0, -1);
    const previousSnapshot = nextHistory[nextHistory.length - 1];
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      initWhiteCanvas(canvas);
      ctx.drawImage(img, 0, 0);
      setHistory(nextHistory);
    };
    img.src = previousSnapshot;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    initWhiteCanvas(canvas);
    const snapshot = canvas.toDataURL('image/png');
    setHistory((prev) => [...prev.slice(-19), snapshot]);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSave(canvas.toDataURL('image/png'));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#F4F7F9] sm:items-center sm:justify-center sm:bg-slate-900/60 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Lienzo digital de arte terapia"
    >
      <div className="flex h-full w-full flex-col bg-white sm:h-auto sm:max-h-[92vh] sm:max-w-3xl sm:overflow-hidden sm:rounded-3xl sm:border sm:border-slate-200 sm:shadow-xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
            Cancelar
          </button>
          <h2 className="text-base font-semibold text-slate-900">Lienzo digital</h2>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
          >
            <Check className="h-4 w-4" />
            Usar obra
          </button>
        </div>

        {/* Drawing surface */}
        <div className="flex flex-1 items-center justify-center overflow-hidden bg-slate-100/80 p-3 sm:p-5">
          <canvas
            ref={canvasRef}
            width={1000}
            height={750}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            style={{ touchAction: 'none' }}
            className="max-h-full w-full max-w-full cursor-crosshair rounded-2xl border border-slate-200 bg-white shadow-xs aspect-[4/3]"
          />
        </div>

        {/* Controls */}
        <div className="space-y-3 border-t border-slate-200 bg-white px-4 py-3 pb-safe">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Color swatches */}
            <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Color de pincel">
              {PALETA_CLINICA.map((swatch) => {
                const selected = !isEraser && color === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => {
                      setIsEraser(false);
                      setColor(swatch.hex);
                    }}
                    aria-label={swatch.name}
                    aria-checked={selected}
                    role="radio"
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-transform active:scale-95 ${
                      selected ? 'scale-110 border-slate-900' : 'border-slate-200'
                    }`}
                  >
                    <span
                      className="h-7 w-7 rounded-full"
                      style={{ backgroundColor: swatch.hex }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Utility buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEraser((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors ${
                  isEraser
                    ? 'border-teal-600 bg-teal-50 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Eraser className="h-4 w-4" />
                Borrador
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length <= 1}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Undo2 className="h-4 w-4" />
                Deshacer
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                Limpiar
              </button>
            </div>
          </div>

          {/* Brush thickness */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Grosor:</span>
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              {GROSORES.map((g) => (
                <button
                  key={g.label}
                  type="button"
                  onClick={() => setLineWidth(g.size)}
                  className={`min-h-[36px] rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    lineWidth === g.size
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
