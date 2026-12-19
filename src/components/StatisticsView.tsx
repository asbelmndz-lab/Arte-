import React, { useMemo } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import {
  OPCIONES_EXPRESION_PRESENCIAL,
  OPCIONES_EXPRESION_VIRTUAL,
  Participante,
  RegistroSesion,
  obtenerEtiquetaExpresion,
} from '../types/clinical';
import { formatShortDate } from '../utils/thursdayUtils';

interface StatisticsViewProps {
  participantes: Participante[];
  registros: RegistroSesion[];
  onExportJson: () => void;
  onExportParticipantesCsv: () => void;
  onExportSesionesCsv: () => void;
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({
  participantes,
  registros,
  onExportJson,
  onExportParticipantesCsv,
  onExportSesionesCsv,
}) => {
  const stats = useMemo(() => {
    const totalParticipantes = participantes.length;
    const totalPacientes = participantes.filter(
      (p) => p.tipoParticipante === '1. Paciente'
    ).length;
    const totalAcompanantes = totalParticipantes - totalPacientes;
    const totalRegistros = registros.length;

    // Agrupar por fecha de sesión (jueves documentados)
    const byDateMap = new Map<
      string,
      { fecha: string; registros: number; maxParticipantes: number }
    >();
    for (const r of registros) {
      const existing = byDateMap.get(r.fechaSesion);
      if (!existing) {
        byDateMap.set(r.fechaSesion, {
          fecha: r.fechaSesion,
          registros: 1,
          maxParticipantes: r.numeroParticipantes,
        });
      } else {
        existing.registros += 1;
        existing.maxParticipantes = Math.max(
          existing.maxParticipantes,
          r.numeroParticipantes
        );
      }
    }

    const sesionesPorFecha = Array.from(byDateMap.values()).sort((a, b) =>
      a.fecha.localeCompare(b.fecha)
    );
    const totalSesionesJueves = sesionesPorFecha.length;
    const promedioParticipantes =
      totalSesionesJueves > 0
        ? sesionesPorFecha.reduce((acc, s) => acc + s.maxParticipantes, 0) /
          totalSesionesJueves
        : 0;

    const presencialCount = registros.filter((r) => r.canalExpresion === 'presencial').length;
    const virtualCount = registros.filter((r) => r.canalExpresion === 'virtual').length;

    const distribucionPresencial = OPCIONES_EXPRESION_PRESENCIAL.map((label) => ({
      label,
      count: registros.filter(
        (r) => r.canalExpresion === 'presencial' && obtenerEtiquetaExpresion(r) === label
      ).length,
    }));

    const distribucionVirtual = OPCIONES_EXPRESION_VIRTUAL.map((label) => ({
      label,
      count: registros.filter(
        (r) => r.canalExpresion === 'virtual' && obtenerEtiquetaExpresion(r) === label
      ).length,
    }));

    const maxBarValue = Math.max(
      1,
      ...sesionesPorFecha.map((s) => Math.max(s.registros, s.maxParticipantes))
    );

    return {
      totalParticipantes,
      totalPacientes,
      totalAcompanantes,
      totalRegistros,
      totalSesionesJueves,
      promedioParticipantes,
      presencialCount,
      virtualCount,
      distribucionPresencial,
      distribucionVirtual,
      sesionesPorFecha,
      maxBarValue,
    };
  }, [participantes, registros]);

  const totalCanal = Math.max(1, stats.presencialCount + stats.virtualCount);
  const presencialPct = Math.round((stats.presencialCount / totalCanal) * 100);
  const virtualPct = stats.totalRegistros > 0 ? 100 - presencialPct : 0;

  return (
    <section className="space-y-6">
      {/* Header + Export controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Estadísticas y resumen clínico
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Indicadores operativos de sesiones semanales de arte terapia · Hospital Hermanos Ameijeiras
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportParticipantesCsv}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-800 whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4 text-teal-600" />
            Participantes CSV
          </button>
          <button
            type="button"
            onClick={onExportSesionesCsv}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-800 whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4 text-amber-600" />
            Sesiones CSV
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-teal-600 px-4 text-xs font-semibold text-white hover:bg-teal-700 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Exportar JSON
          </button>
        </div>
      </div>

      {/* 4-column KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total de participantes</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.totalParticipantes}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {stats.totalPacientes} pacientes · {stats.totalAcompanantes} acompañantes
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Registros / expresiones</p>
          <p className="mt-2 font-display text-3xl font-bold text-teal-700 tabular-nums">
            {stats.totalRegistros}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {stats.presencialCount} presenciales · {stats.virtualCount} virtuales
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Sesiones de jueves</p>
          <p className="mt-2 font-display text-3xl font-bold text-amber-700 tabular-nums">
            {stats.totalSesionesJueves}
          </p>
          <p className="mt-1 text-xs text-slate-500">Fechas clínicas documentadas</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Promedio por sesión</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.promedioParticipantes.toFixed(1)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Participantes promedio / jueves</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Chart 1: Presencial vs Virtual & Expression Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Distribución por tipo de expresión
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Comparativa entre canal presencial y canal virtual
            </p>
          </div>

          {/* Stacked comparison bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-teal-800 tabular-nums">
                Presencial: {stats.presencialCount} ({presencialPct}%)
              </span>
              <span className="text-amber-800 tabular-nums">
                Virtual: {stats.virtualCount} ({virtualPct}%)
              </span>
            </div>
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                style={{ width: `${presencialPct}%` }}
                className="bg-teal-600 transition-all duration-300"
              />
              <div
                style={{ width: `${virtualPct}%` }}
                className="bg-amber-500 transition-all duration-300"
              />
            </div>
          </div>

          {/* Sub-categories */}
          <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-teal-800">Canal presencial</h3>
              {stats.distribucionPresencial.map((item) => {
                const widthPct =
                  stats.totalRegistros > 0
                    ? Math.round((item.count / stats.totalRegistros) * 100)
                    : 0;
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-700">{item.label}</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full rounded-full bg-teal-600"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-amber-800">Canal virtual</h3>
              {stats.distribucionVirtual.map((item) => {
                const widthPct =
                  stats.totalRegistros > 0
                    ? Math.round((item.count / stats.totalRegistros) * 100)
                    : 0;
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-700">{item.label}</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full rounded-full bg-amber-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chart 2: Registros & Participantes por fecha de jueves */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Participantes y registros por jueves
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Evolución cronológica de asistencia y expresiones documentadas
            </p>
          </div>

          {stats.sesionesPorFecha.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Registra sesiones de jueves para visualizar la gráfica de evolución.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-xs bg-teal-600" />
                  Participantes en sesión
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-xs bg-amber-500" />
                  Expresiones registradas
                </span>
              </div>

              <div className="flex items-end gap-3 overflow-x-auto pb-2 pt-4 min-h-[210px]">
                {stats.sesionesPorFecha.slice(-8).map((s) => {
                  const pHeight = Math.max(
                    12,
                    Math.round((s.maxParticipantes / stats.maxBarValue) * 140)
                  );
                  const rHeight = Math.max(
                    12,
                    Math.round((s.registros / stats.maxBarValue) * 140)
                  );
                  return (
                    <div
                      key={s.fecha}
                      className="flex min-w-[68px] flex-1 flex-col items-center gap-2"
                    >
                      <div className="flex h-[155px] items-end gap-1.5">
                        <div className="flex flex-col items-center gap-1">
                          <span className="font-mono text-[10px] font-semibold text-teal-800 tabular-nums">
                            {s.maxParticipantes}
                          </span>
                          <div
                            style={{ height: `${pHeight}px` }}
                            className="w-5 rounded-t-md bg-teal-600"
                            title={`${s.maxParticipantes} participantes`}
                          />
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <span className="font-mono text-[10px] font-semibold text-amber-800 tabular-nums">
                            {s.registros}
                          </span>
                          <div
                            style={{ height: `${rHeight}px` }}
                            className="w-5 rounded-t-md bg-amber-500"
                            title={`${s.registros} registros`}
                          />
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {formatShortDate(s.fecha)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
