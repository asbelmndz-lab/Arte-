import React, { useState } from 'react';
import { Edit3, Image as ImageIcon, RotateCcw, User, X, ZoomIn, ZoomOut } from 'lucide-react';
import {
  Participante,
  RegistroSesion,
  obtenerEtiquetaExpresion,
} from '../types/clinical';
import { formatLongDate } from '../utils/thursdayUtils';

interface ArtworkLightboxModalProps {
  registro: RegistroSesion;
  participante?: Participante;
  onClose: () => void;
  onEdit?: (registro: RegistroSesion) => void;
  onViewParticipante?: (participante: Participante) => void;
}

export const ArtworkLightboxModal: React.FC<ArtworkLightboxModalProps> = ({
  registro,
  participante,
  onClose,
  onEdit,
  onViewParticipante,
}) => {
  const [zoom, setZoom] = useState(1);

  const zoomIn = () => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
  const resetZoom = () => setZoom(1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de obra: ${registro.tituloObra}`}
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-700 bg-white shadow-2xl lg:flex-row">
        {/* Left: Artwork viewport with zoom */}
        <div className="relative flex min-h-[280px] flex-1 flex-col bg-slate-950 lg:min-h-[540px]">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 text-slate-200">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={zoomOut}
                disabled={zoom <= 1}
                aria-label="Alejar imagen"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-slate-900 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[54px] text-center font-mono text-xs font-medium tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={zoomIn}
                disabled={zoom >= 2.5}
                aria-label="Acercar imagen"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-slate-900 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={resetZoom}
                  aria-label="Restablecer zoom"
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Ajustar
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar visor"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-slate-900 text-slate-200 hover:bg-slate-800 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto p-4">
            {registro.imagenUri ? (
              <img
                src={registro.imagenUri}
                alt={registro.tituloObra}
                referrerPolicy="no-referrer"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                className="max-h-[62vh] max-w-full rounded-xl object-contain transition-transform duration-150 lg:max-h-[78vh]"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 p-8 text-center text-slate-400">
                <ImageIcon className="h-12 w-12 opacity-60" />
                <p className="text-sm font-medium text-slate-200">
                  Registro sin imagen adjunta
                </p>
                <p className="text-xs text-slate-400">
                  Expresión registrada: {obtenerEtiquetaExpresion(registro)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Clinical metadata panel */}
        <aside className="flex w-full shrink-0 flex-col justify-between overflow-y-auto border-t border-slate-200 bg-white p-5 lg:w-96 lg:border-l lg:border-t-0 sm:p-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{registro.tituloObra}</h2>
                <p className="mt-1 text-xs text-slate-600 capitalize">
                  {formatLongDate(registro.fechaSesion)}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar visor"
                className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:flex"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {participante && (
              <div className="border-y border-slate-100 py-3.5 text-sm">
                <p className="font-semibold text-slate-900">{participante.nombreCompleto}</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {participante.tipoParticipante} ·{' '}
                  <span className="font-mono">{participante.numeroHistoriaClinica}</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {participante.diagnosticoIngreso}
                </p>
              </div>
            )}

            <dl className="space-y-3 text-xs">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">Canal de expresión</dt>
                <dd className="font-semibold text-slate-900">
                  {registro.canalExpresion === 'presencial' ? 'Presencial' : 'Virtual'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">Expresión creativa</dt>
                <dd className="font-semibold text-slate-900">
                  {obtenerEtiquetaExpresion(registro)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">Sesión</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {registro.sesiones}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">Participaciones</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {registro.participaciones}
                </dd>
              </div>
              {/* Ciclo ubicado inmediatamente debajo de Módulo */}
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">Módulo</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {registro.modulo}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">Ciclo</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {registro.ciclo}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">Participantes en sesión</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {registro.numeroParticipantes}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500">Registros recolectados</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {registro.registros}
                </dd>
              </div>
            </dl>

            {registro.notasSesion?.trim() && (
              <div className="border-t border-slate-100 pt-3.5">
                <p className="text-xs font-medium text-slate-500">Observaciones clínicas</p>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                  {registro.notasSesion}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {participante && onViewParticipante && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewParticipante(participante);
                }}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <User className="h-4 w-4" />
                Ver ficha
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(registro);
                }}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 text-xs font-semibold text-white hover:bg-teal-700 whitespace-nowrap"
              >
                <Edit3 className="h-4 w-4" />
                Editar registro
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
