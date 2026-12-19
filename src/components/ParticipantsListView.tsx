import React, { useMemo, useState } from 'react';
import { CalendarPlus, ChevronRight, Search, UserPlus, X } from 'lucide-react';
import {
  ModalidadParticipacion,
  OPCIONES_MODALIDAD,
  OPCIONES_TIPO_PARTICIPANTE,
  Participante,
  TipoParticipante,
  obtenerIniciales,
} from '../types/clinical';

interface ParticipantsListViewProps {
  participantes: Participante[];
  registrosCountByParticipante: Map<string, number>;
  onSelectParticipante: (participante: Participante) => void;
  onQuickAddThursday: (participante: Participante) => void;
  onNewParticipante: () => void;
}

export const ParticipantsListView: React.FC<ParticipantsListViewProps> = ({
  participantes,
  registrosCountByParticipante,
  onSelectParticipante,
  onQuickAddThursday,
  onNewParticipante,
}) => {
  const [query, setQuery] = useState('');
  const [tipoFilter, setTipoFilter] = useState<'todos' | TipoParticipante>('todos');
  const [modalidadFilter, setModalidadFilter] = useState<'todas' | ModalidadParticipacion>('todas');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return participantes.filter((p) => {
      if (tipoFilter !== 'todos' && p.tipoParticipante !== tipoFilter) return false;
      if (modalidadFilter !== 'todas' && p.modalidadParticipacion !== modalidadFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.nombreCompleto.toLowerCase().includes(q) ||
        p.numeroHistoriaClinica.toLowerCase().includes(q) ||
        p.diagnosticoIngreso.toLowerCase().includes(q) ||
        (p.medicoResponsable ?? '').toLowerCase().includes(q)
      );
    });
  }, [participantes, query, tipoFilter, modalidadFilter]);

  const hasActiveFilters =
    query.trim().length > 0 || tipoFilter !== 'todos' || modalidadFilter !== 'todas';

  return (
    <section className="space-y-6">
      {/* Intro & Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Participantes del programa
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Hospital Hermanos Ameijeiras · Sesiones semanales de arte terapia cada jueves
          </p>
        </div>

        <div className="relative w-full lg:max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, expediente o CIE-11..."
            aria-label="Buscar participantes"
            className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {/* Tipo filter */}
          <div
            className="inline-flex items-center rounded-xl bg-slate-200/70 p-1"
            role="group"
            aria-label="Filtrar por tipo de participante"
          >
            <button
              type="button"
              onClick={() => setTipoFilter('todos')}
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tipoFilter === 'todos'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos
            </button>
            {OPCIONES_TIPO_PARTICIPANTE.map((tipo) => (
              <button
                key={tipo}
                type="button"
                onClick={() => setTipoFilter(tipo)}
                className={`min-h-[40px] rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tipoFilter === tipo
                    ? 'bg-white text-teal-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tipo.replace(/^\d+\.\s*/, '')}
              </button>
            ))}
          </div>

          {/* Modalidad filter */}
          <div
            className="inline-flex flex-wrap items-center rounded-xl bg-slate-200/70 p-1"
            role="group"
            aria-label="Filtrar por modalidad"
          >
            <button
              type="button"
              onClick={() => setModalidadFilter('todas')}
              className={`min-h-[40px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                modalidadFilter === 'todas'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todas las modalidades
            </button>
            {OPCIONES_MODALIDAD.map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => setModalidadFilter(mod)}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  modalidadFilter === mod
                    ? 'bg-white text-teal-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mod.replace(/^\d+\.\s*/, '')}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs font-medium text-slate-500 tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'participante' : 'participantes'}
          {hasActiveFilters ? ` de ${participantes.length}` : ''}
        </p>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-900">
            {participantes.length === 0
              ? 'Aún no hay participantes registrados'
              : 'No se encontraron participantes con esos criterios'}
          </p>
          <p className="mt-1.5 text-sm text-slate-600">
            {participantes.length === 0
              ? 'Agrega el primer paciente o acompañante para documentar las sesiones de los jueves.'
              : 'Prueba limpiando la búsqueda o ajustando los filtros activos.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setTipoFilter('todos');
                  setModalidadFilter('todas');
                }}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Restablecer filtros
              </button>
            )}
            <button
              type="button"
              onClick={onNewParticipante}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white hover:bg-teal-700"
            >
              <UserPlus className="h-4 w-4" />
              Nuevo participante
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => {
            const count = registrosCountByParticipante.get(p.id) ?? 0;
            const esPaciente = p.tipoParticipante === '1. Paciente';

            return (
              <article
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-300"
              >
                <div>
                  {/* Clickable top identity area */}
                  <button
                    type="button"
                    onClick={() => onSelectParticipante(p)}
                    className="group flex w-full items-start gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-xl"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ${
                        esPaciente
                          ? 'bg-teal-50 text-teal-800'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {obtenerIniciales(p.nombreCompleto)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="truncate text-base font-semibold text-slate-900 group-hover:text-teal-700">
                          {p.nombreCompleto}
                        </h2>
                        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-600" />
                      </div>

                      {/* Clean unboxed metadata (zero-pill discipline) */}
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                        <span className="font-medium text-slate-800">
                          {p.tipoParticipante}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="tabular-nums">{p.edad} años</span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span>{p.modalidadParticipacion}</span>
                      </div>
                    </div>
                  </button>

                  {/* Clinical summary lines */}
                  <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5 text-xs">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-slate-500">Expediente</span>
                      <span className="font-mono font-medium text-slate-800 tabular-nums">
                        {p.numeroHistoriaClinica}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Diagnóstico CIE-11: </span>
                      <span className="font-medium text-slate-800">
                        {p.diagnosticoIngreso}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card footer: count + quick "+ Jueves" action */}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectParticipante(p)}
                    className="min-h-[44px] text-left text-xs font-medium text-slate-600 hover:text-teal-700 tabular-nums"
                  >
                    {count} {count === 1 ? 'registro de jueves' : 'registros de jueves'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onQuickAddThursday(p)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700 active:scale-[0.98] whitespace-nowrap shrink-0"
                  >
                    <CalendarPlus className="h-4 w-4" />
                    + Jueves
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
