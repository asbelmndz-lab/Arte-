import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarPlus,
  Edit3,
  Image as ImageIcon,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  Participante,
  RegistroSesion,
  obtenerEtiquetaExpresion,
  obtenerIniciales,
} from '../types/clinical';
import { formatClinicalDate } from '../utils/thursdayUtils';

interface ParticipantDetailViewProps {
  participante: Participante;
  registros: RegistroSesion[];
  onBack: () => void;
  onEditParticipante: (p: Participante) => void;
  onDeleteParticipante: (participanteId: string) => Promise<void>;
  onAddRegistro: (p: Participante) => void;
  onEditRegistro: (r: RegistroSesion) => void;
  onDeleteRegistro: (registroId: string) => Promise<void>;
  onOpenLightbox: (r: RegistroSesion) => void;
}

export const ParticipantDetailView: React.FC<ParticipantDetailViewProps> = ({
  participante,
  registros,
  onBack,
  onEditParticipante,
  onDeleteParticipante,
  onAddRegistro,
  onEditRegistro,
  onDeleteRegistro,
  onOpenLightbox,
}) => {
  const [confirmDeleteParticipant, setConfirmDeleteParticipant] = useState(false);
  const [confirmDeleteRegistroId, setConfirmDeleteRegistroId] = useState<string | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const registrosOrdenados = useMemo(
    () =>
      [...registros].sort((a, b) => b.fechaSesion.localeCompare(a.fechaSesion)),
    [registros]
  );

  const handleConfirmDeleteParticipante = async () => {
    setDeleting(true);
    try {
      await onDeleteParticipante(participante.id);
    } finally {
      setDeleting(false);
      setConfirmDeleteParticipant(false);
    }
  };

  const handleConfirmDeleteRegistro = async () => {
    if (!confirmDeleteRegistroId) return;
    setDeleting(true);
    try {
      await onDeleteRegistro(confirmDeleteRegistroId);
    } finally {
      setDeleting(false);
      setConfirmDeleteRegistroId(null);
    }
  };

  const hospitalizacionDisplay = participante.numeroHospitalizacion?.trim()
    ? participante.numeroHospitalizacion.trim()
    : 'No aplica';

  return (
    <section className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Volver a la lista"
            className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {participante.nombreCompleto}
            </h1>
            <p className="text-xs text-slate-600">
              {participante.tipoParticipante} ·{' '}
              <span className="font-mono">{participante.numeroHistoriaClinica}</span> ·{' '}
              {participante.modalidadParticipacion}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEditParticipante(participante)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Edit3 className="h-4 w-4" />
            Editar ficha
          </button>
          <button
            type="button"
            onClick={() => onAddRegistro(participante)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-amber-600 px-4 text-sm font-semibold text-white hover:bg-amber-700"
          >
            <CalendarPlus className="h-4 w-4" />
            Nueva expresión
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteParticipant(true)}
            aria-label="Eliminar participante"
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Clinical & Sociodemographic Summary Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 font-display text-lg font-bold text-teal-800">
            {obtenerIniciales(participante.nombreCompleto)}
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Resumen sociodemográfico y clínico
            </h2>
            <p className="text-xs text-slate-500">
              Diagnóstico CIE-11: <span className="font-medium text-slate-800">{participante.diagnosticoIngreso}</span>
            </p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3 text-sm">
          <div>
            <dt className="text-xs text-slate-500">1. Tipo de participante</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{participante.tipoParticipante}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">N.º Historia Clínica</dt>
            <dd className="mt-0.5 font-mono font-medium text-slate-900">
              {participante.numeroHistoriaClinica}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Edad al ingreso</dt>
            <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
              {participante.edad} años
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Sexo</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{participante.sexo}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Nivel educativo</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{participante.nivelEducativo}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Ocupación</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{participante.ocupacion}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Modalidad de participación</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {participante.modalidadParticipacion}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Número de hospitalización</dt>
            <dd className="mt-0.5 font-mono font-medium text-slate-900">
              {hospitalizacionDisplay}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Médico responsable</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {participante.medicoResponsable?.trim() || 'No registrado'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Teléfono de contacto</dt>
            <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
              {participante.telefonoContacto?.trim() || 'No registrado'}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-slate-500">Diagnóstico de ingreso (CIE-11)</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {participante.diagnosticoIngreso}
            </dd>
          </div>
          {participante.observacionesClinicas?.trim() && (
            <div className="sm:col-span-2 lg:col-span-3 border-t border-slate-100 pt-4">
              <dt className="text-xs text-slate-500">Observaciones clínicas</dt>
              <dd className="mt-1 whitespace-pre-line text-sm text-slate-700 leading-relaxed">
                {participante.observacionesClinicas}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* Chronological Thursday Expressions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Expresiones creativas de los jueves
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {registrosOrdenados.length}{' '}
              {registrosOrdenados.length === 1
                ? 'registro documentado'
                : 'registros documentados'}
            </p>
          </div>
        </div>

        {registrosOrdenados.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Sin registros de sesiones todavía
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Registra la primera obra o expresión creativa de este participante en la sesión del jueves.
            </p>
            <button
              type="button"
              onClick={() => onAddRegistro(participante)}
              className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-amber-600 px-5 text-sm font-semibold text-white hover:bg-amber-700"
            >
              <CalendarPlus className="h-4 w-4" />
              Registrar sesión de jueves
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {registrosOrdenados.map((reg) => (
              <article
                key={reg.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:p-5"
              >
                {/* Artwork thumbnail */}
                <button
                  type="button"
                  onClick={() => onOpenLightbox(reg)}
                  className="group relative h-44 w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 sm:h-36 sm:w-48"
                >
                  {reg.imagenUri ? (
                    <img
                      src={reg.imagenUri}
                      alt={reg.tituloObra}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-teal-50 to-slate-100 px-3 text-center">
                      <ImageIcon className="h-6 w-6 text-teal-600/70" />
                      <span className="text-xs font-medium text-slate-600">
                        {obtenerEtiquetaExpresion(reg)}
                      </span>
                    </div>
                  )}
                </button>

                {/* Metadata */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">
                          {reg.tituloObra}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {formatClinicalDate(reg.fechaSesion)} ·{' '}
                          <span className="font-medium text-slate-800">
                            {reg.canalExpresion === 'presencial' ? 'Presencial' : 'Virtual'}
                          </span>{' '}
                          · {obtenerEtiquetaExpresion(reg)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditRegistro(reg)}
                          aria-label={`Editar ${reg.tituloObra}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteRegistroId(reg.id)}
                          aria-label={`Eliminar ${reg.tituloObra}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Numeric operationalization variables: Ciclo ubicado inmediatamente debajo de Módulo */}
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs sm:grid-cols-3">
                      <div>
                        <span className="text-slate-500">Sesión: </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {reg.sesiones}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Participaciones: </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {reg.participaciones}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Registros: </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {reg.registros}
                        </span>
                      </div>
                      <div className="col-span-2 sm:col-span-1 space-y-1">
                        <div>
                          <span className="text-slate-500">Módulo: </span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {reg.modulo}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Ciclo: </span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {reg.ciclo}
                          </span>
                        </div>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-500">Participantes en sesión: </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {reg.numeroParticipantes}
                        </span>
                      </div>
                    </div>

                    {reg.notasSesion?.trim() && (
                      <p className="mt-3 text-xs leading-relaxed text-slate-600">
                        {reg.notasSesion}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Dialog: Delete Participant (Cascade) */}
      {confirmDeleteParticipant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Eliminar participante y sus registros
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Se eliminará permanentemente la ficha de{' '}
              <strong className="text-slate-900">{participante.nombreCompleto}</strong> junto con{' '}
              <strong className="text-slate-900 tabular-nums">
                {registrosOrdenados.length}{' '}
                {registrosOrdenados.length === 1
                  ? 'expresión creativa asociada'
                  : 'expresiones creativas asociadas'}
              </strong>{' '}
              (borrado en cascada). Esta acción no se puede deshacer.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteParticipant(false)}
                className="min-h-[48px] rounded-xl border border-slate-200 px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDeleteParticipante}
                className="min-h-[48px] rounded-xl bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Eliminando...' : 'Eliminar definitivamente'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog: Delete Single Session Record */}
      {confirmDeleteRegistroId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Eliminar registro de sesión</h3>
            <p className="mt-2 text-sm text-slate-600">
              Esta expresión creativa y su imagen adjunta serán eliminadas del almacenamiento local.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteRegistroId(null)}
                className="min-h-[48px] rounded-xl border border-slate-200 px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDeleteRegistro}
                className="min-h-[48px] rounded-xl bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Eliminando...' : 'Eliminar registro'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
