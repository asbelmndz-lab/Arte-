import React, { useMemo, useState } from 'react';
import { CalendarPlus, Image as ImageIcon } from 'lucide-react';
import {
  CanalExpresion,
  Participante,
  RegistroSesion,
  obtenerEtiquetaExpresion,
} from '../types/clinical';
import { formatClinicalDate } from '../utils/thursdayUtils';

interface GalleryViewProps {
  registros: RegistroSesion[];
  participantesById: Map<string, Participante>;
  onOpenLightbox: (registro: RegistroSesion) => void;
  onAddRegistro: () => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  registros,
  participantesById,
  onOpenLightbox,
  onAddRegistro,
}) => {
  const [fechaFilter, setFechaFilter] = useState('todas');
  const [canalFilter, setCanalFilter] = useState<'todos' | CanalExpresion>('todos');
  const [moduloFilter, setModuloFilter] = useState('todos');
  const [cicloFilter, setCicloFilter] = useState('todos');

  const uniqueFechas = useMemo(
    () => Array.from(new Set(registros.map((r) => r.fechaSesion))).sort((a, b) => b.localeCompare(a)),
    [registros]
  );

  const uniqueModulos = useMemo(
    () => Array.from(new Set(registros.map((r) => r.modulo))).sort((a, b) => a - b),
    [registros]
  );

  const uniqueCiclos = useMemo(
    () => Array.from(new Set(registros.map((r) => r.ciclo))).sort((a, b) => a - b),
    [registros]
  );

  const filtered = useMemo(() => {
    return registros.filter((r) => {
      if (fechaFilter !== 'todas' && r.fechaSesion !== fechaFilter) return false;
      if (canalFilter !== 'todos' && r.canalExpresion !== canalFilter) return false;
      if (moduloFilter !== 'todos' && String(r.modulo) !== moduloFilter) return false;
      if (cicloFilter !== 'todos' && String(r.ciclo) !== cicloFilter) return false;
      return true;
    });
  }, [registros, fechaFilter, canalFilter, moduloFilter, cicloFilter]);

  const hasFilters =
    fechaFilter !== 'todas' ||
    canalFilter !== 'todos' ||
    moduloFilter !== 'todos' ||
    cicloFilter !== 'todos';

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Galería de jueves
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Archivo visual local de obras y expresiones creativas por sesión, módulo y ciclo
          </p>
        </div>

        <button
          type="button"
          onClick={onAddRegistro}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-amber-700 whitespace-nowrap shrink-0"
        >
          <CalendarPlus className="h-4 w-4" />
          Nueva expresión
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="g-fecha" className="block text-xs font-medium text-slate-600">
            Fecha de jueves
          </label>
          <select
            id="g-fecha"
            value={fechaFilter}
            onChange={(e) => setFechaFilter(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
          >
            <option value="todas">Todas las fechas</option>
            {uniqueFechas.map((f) => (
              <option key={f} value={f}>
                {formatClinicalDate(f)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-600">Canal</span>
          <div className="mt-1 grid grid-cols-3 rounded-xl bg-slate-100 p-1">
            {(
              [
                ['todos', 'Todos'],
                ['presencial', 'Presencial'],
                ['virtual', 'Virtual'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setCanalFilter(val)}
                className={`min-h-[36px] rounded-lg text-xs font-medium transition-colors ${
                  canalFilter === val
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="g-modulo" className="block text-xs font-medium text-slate-600">
            Módulo
          </label>
          <select
            id="g-modulo"
            value={moduloFilter}
            onChange={(e) => setModuloFilter(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none"
          >
            <option value="todos">Todos los módulos</option>
            {uniqueModulos.map((m) => (
              <option key={m} value={String(m)}>
                Módulo {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="g-ciclo" className="block text-xs font-medium text-slate-600">
            Ciclo
          </label>
          <select
            id="g-ciclo"
            value={cicloFilter}
            onChange={(e) => setCicloFilter(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none"
          >
            <option value="todos">Todos los ciclos</option>
            {uniqueCiclos.map((c) => (
              <option key={c} value={String(c)}>
                Ciclo {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'obra mostrada' : 'obras mostradas'}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setFechaFilter('todas');
              setCanalFilter('todos');
              setModuloFilter('todos');
              setCicloFilter('todos');
            }}
            className="font-medium text-teal-700 hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-900">
            No hay obras que coincidan con los filtros
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Ajusta los criterios o registra una nueva expresión creativa de los jueves.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((reg) => {
            const p = participantesById.get(reg.pacienteId);
            return (
              <article
                key={reg.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-teal-300"
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(reg)}
                  className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {reg.imagenUri ? (
                      <img
                        src={reg.imagenUri}
                        alt={reg.tituloObra}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-teal-50 via-white to-amber-50/70 p-6 text-center">
                        <ImageIcon className="h-8 w-8 text-teal-600/60" />
                        <span className="text-xs font-medium text-slate-600">
                          {obtenerEtiquetaExpresion(reg)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h2 className="truncate text-base font-semibold text-slate-900 group-hover:text-teal-700">
                      {reg.tituloObra}
                    </h2>
                    <p className="mt-0.5 truncate text-xs font-medium text-slate-700">
                      {p ? p.nombreCompleto : 'Participante'}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      {formatClinicalDate(reg.fechaSesion)} ·{' '}
                      {reg.canalExpresion === 'presencial' ? 'Presencial' : 'Virtual'}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
                      Sesión {reg.sesiones} · Módulo {reg.modulo} · Ciclo {reg.ciclo}
                    </p>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
