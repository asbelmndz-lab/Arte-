import React, { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import {
  ModalidadParticipacion,
  NivelEducativo,
  OPCIONES_MODALIDAD,
  OPCIONES_NIVEL_EDUCATIVO,
  OPCIONES_OCUPACION,
  OPCIONES_SEXO,
  OPCIONES_TIPO_PARTICIPANTE,
  Ocupacion,
  Participante,
  SUGERENCIAS_CIE11,
  Sexo,
  TipoParticipante,
} from '../types/clinical';
import { ParticipanteInput } from '../hooks/useClinicalStore';

interface ParticipantFormModalProps {
  initialData?: Participante | null;
  onSave: (data: ParticipanteInput) => Promise<void>;
  onCancel: () => void;
}

interface FormErrors {
  tipoParticipante?: string;
  nombreCompleto?: string;
  numeroHistoriaClinica?: string;
  edad?: string;
  sexo?: string;
  nivelEducativo?: string;
  ocupacion?: string;
  modalidadParticipacion?: string;
  diagnosticoIngreso?: string;
}

export const ParticipantFormModal: React.FC<ParticipantFormModalProps> = ({
  initialData,
  onSave,
  onCancel,
}) => {
  // Orden exacto exigido: inicia con Tipo de participante
  const [tipoParticipante, setTipoParticipante] = useState<TipoParticipante>(
    initialData?.tipoParticipante ?? '1. Paciente'
  );
  const [nombreCompleto, setNombreCompleto] = useState(initialData?.nombreCompleto ?? '');
  const [numeroHistoriaClinica, setNumeroHistoriaClinica] = useState(
    initialData?.numeroHistoriaClinica ?? ''
  );
  const [edad, setEdad] = useState(initialData ? String(initialData.edad) : '');
  const [sexo, setSexo] = useState<Sexo>(initialData?.sexo ?? '2. Femenino');
  const [nivelEducativo, setNivelEducativo] = useState<NivelEducativo>(
    initialData?.nivelEducativo ?? '4. Secundaria'
  );
  const [ocupacion, setOcupacion] = useState<Ocupacion>(
    initialData?.ocupacion ?? '1. Sin vínculo laboral'
  );

  // Datos clínicos
  const [modalidadParticipacion, setModalidadParticipacion] =
    useState<ModalidadParticipacion>(
      initialData?.modalidadParticipacion ?? '1. Ingresado'
    );
  const [numeroHospitalizacion, setNumeroHospitalizacion] = useState(
    initialData?.numeroHospitalizacion ?? ''
  );
  const [diagnosticoIngreso, setDiagnosticoIngreso] = useState(
    initialData?.diagnosticoIngreso ?? ''
  );
  const [telefonoContacto, setTelefonoContacto] = useState(
    initialData?.telefonoContacto ?? ''
  );
  const [medicoResponsable, setMedicoResponsable] = useState(
    initialData?.medicoResponsable ?? ''
  );
  const [observacionesClinicas, setObservacionesClinicas] = useState(
    initialData?.observacionesClinicas ?? ''
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!tipoParticipante) next.tipoParticipante = 'Selecciona el tipo de participante.';
    if (!nombreCompleto.trim()) next.nombreCompleto = 'El nombre completo es obligatorio.';
    if (!numeroHistoriaClinica.trim()) {
      next.numeroHistoriaClinica = 'El número de historia clínica es obligatorio.';
    }
    const parsedEdad = Number(edad);
    if (!edad.trim() || Number.isNaN(parsedEdad) || parsedEdad < 1 || parsedEdad > 120) {
      next.edad = 'Ingresa una edad válida (1 a 120 años).';
    }
    if (!sexo) next.sexo = 'Selecciona el sexo.';
    if (!nivelEducativo) next.nivelEducativo = 'Selecciona el nivel educativo.';
    if (!ocupacion) next.ocupacion = 'Selecciona la ocupación.';
    if (!modalidadParticipacion) next.modalidadParticipacion = 'Selecciona la modalidad.';
    if (!diagnosticoIngreso.trim()) {
      next.diagnosticoIngreso = 'El diagnóstico de ingreso (CIE-11) es obligatorio.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || saving) return;
    setSaving(true);
    try {
      await onSave({
        id: initialData?.id,
        tipoParticipante,
        nombreCompleto: nombreCompleto.trim(),
        numeroHistoriaClinica: numeroHistoriaClinica.trim(),
        edad: Math.round(Number(edad)),
        sexo,
        nivelEducativo,
        ocupacion,
        diagnosticoIngreso: diagnosticoIngreso.trim(),
        modalidadParticipacion,
        numeroHospitalizacion: numeroHospitalizacion.trim(),
        telefonoContacto: telefonoContacto.trim(),
        medicoResponsable: medicoResponsable.trim(),
        observacionesClinicas: observacionesClinicas.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  const errorCount = Object.keys(errors).length;

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Volver a participantes"
            className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {initialData ? 'Editar participante' : 'Nuevo participante'}
            </h1>
            <p className="text-xs text-slate-500">
              Variables sociodemográficas y clínicas · Hospital Hermanos Ameijeiras
            </p>
          </div>
        </div>
      </div>

      {errorCount > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          Revisa {errorCount === 1 ? 'el campo obligatorio pendiente' : `los ${errorCount} campos obligatorios pendientes`} antes de guardar.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* 1. Clasificación inicial: Tipo de participante (PRIMER CAMPO OBLIGATORIO) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">
            01. Tipo de participante *
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Variable nominal dicotómica obligatoria al inicio de la ficha
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup">
            {OPCIONES_TIPO_PARTICIPANTE.map((option) => {
              const active = tipoParticipante === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setTipoParticipante(option);
                    if (
                      option === '2. Acompañante' &&
                      !diagnosticoIngreso.trim()
                    ) {
                      setDiagnosticoIngreso(
                        'QE82 Acompañante / Familiar en apoyo terapéutico'
                      );
                    }
                  }}
                  className={`flex min-h-[52px] items-center justify-between rounded-xl border px-4 text-left text-sm font-semibold transition-colors ${
                    active
                      ? 'border-teal-600 bg-teal-50 text-teal-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span>{option}</span>
                  {active && <Check className="h-4 w-4 text-teal-700" />}
                </button>
              );
            })}
          </div>
          {errors.tipoParticipante && (
            <p className="mt-2 text-xs font-medium text-red-600">{errors.tipoParticipante}</p>
          )}
        </div>

        {/* 2. Datos sociodemográficos */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              02. Datos sociodemográficos
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Identificación y variables sociodemográficas de operacionalización
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="p-nombre" className="block text-xs font-medium text-slate-700">
                Nombre completo *
              </label>
              <input
                id="p-nombre"
                type="text"
                value={nombreCompleto}
                onChange={(e) => setNombreCompleto(e.target.value)}
                placeholder="Ej. Elena Morales Castañeda"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              {errors.nombreCompleto && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.nombreCompleto}</p>
              )}
            </div>

            <div>
              <label htmlFor="p-hc" className="block text-xs font-medium text-slate-700">
                N.º Historia Clínica / Registro *
              </label>
              <input
                id="p-hc"
                type="text"
                value={numeroHistoriaClinica}
                onChange={(e) => setNumeroHistoriaClinica(e.target.value)}
                placeholder="Ej. HHA-2026-0412"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              {errors.numeroHistoriaClinica && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.numeroHistoriaClinica}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="p-edad" className="block text-xs font-medium text-slate-700">
                Edad (años cumplidos al ingreso) *
              </label>
              <input
                id="p-edad"
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                value={edad}
                onChange={(e) => setEdad(e.target.value)}
                placeholder="Ej. 38"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              {errors.edad && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.edad}</p>
              )}
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700">Sexo *</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {OPCIONES_SEXO.map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setSexo(op)}
                    className={`min-h-[48px] rounded-xl border px-3 text-xs font-medium transition-colors ${
                      sexo === op
                        ? 'border-teal-600 bg-teal-50 text-teal-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="p-nivel" className="block text-xs font-medium text-slate-700">
                Nivel educativo *
              </label>
              <select
                id="p-nivel"
                value={nivelEducativo}
                onChange={(e) => setNivelEducativo(e.target.value as NivelEducativo)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                {OPCIONES_NIVEL_EDUCATIVO.map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <span className="block text-xs font-medium text-slate-700">Ocupación *</span>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {OPCIONES_OCUPACION.map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOcupacion(op)}
                    className={`min-h-[48px] rounded-xl border px-4 text-left text-sm font-medium transition-colors ${
                      ocupacion === op
                        ? 'border-teal-600 bg-teal-50 text-teal-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Datos clínicos */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">03. Datos clínicos</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Modalidad asistencial, hospitalización y clasificación CIE-11
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <span className="block text-xs font-medium text-slate-700">
                Modalidad de participación *
              </span>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {OPCIONES_MODALIDAD.map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setModalidadParticipacion(mod)}
                    className={`min-h-[48px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      modalidadParticipacion === mod
                        ? 'border-teal-600 bg-teal-50 text-teal-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {mod}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="p-hosp" className="block text-xs font-medium text-slate-700">
                  Número de hospitalización (opcional)
                </label>
                <input
                  id="p-hosp"
                  type="text"
                  value={numeroHospitalizacion}
                  onChange={(e) => setNumeroHospitalizacion(e.target.value)}
                  placeholder="Dejar vacío si no aplica"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Si queda vacío se mostrará “No aplica” en la ficha clínica.
                </p>
              </div>

              <div>
                <label htmlFor="p-tel" className="block text-xs font-medium text-slate-700">
                  Teléfono de contacto (opcional)
                </label>
                <input
                  id="p-tel"
                  type="tel"
                  value={telefonoContacto}
                  onChange={(e) => setTelefonoContacto(e.target.value)}
                  placeholder="+53 5..."
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="p-cie11" className="block text-xs font-medium text-slate-700">
                Diagnóstico de ingreso (CIE-11) *
              </label>
              <input
                id="p-cie11"
                type="text"
                list="cie11-suggestions-list"
                value={diagnosticoIngreso}
                onChange={(e) => setDiagnosticoIngreso(e.target.value)}
                placeholder="Código o descripción CIE-11..."
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              <datalist id="cie11-suggestions-list">
                {SUGERENCIAS_CIE11.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
              {errors.diagnosticoIngreso && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.diagnosticoIngreso}
                </p>
              )}

              {/* Quick tap CIE-11 frequent presets */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {SUGERENCIAS_CIE11.slice(0, 6).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDiagnosticoIngreso(preset)}
                    className="min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[11px] font-medium text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
                  >
                    {preset.split(' ').slice(0, 3).join(' ')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="p-medico" className="block text-xs font-medium text-slate-700">
                Médico responsable (opcional)
              </label>
              <input
                id="p-medico"
                type="text"
                value={medicoResponsable}
                onChange={(e) => setMedicoResponsable(e.target.value)}
                placeholder="Nombre del especialista a cargo"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="p-obs" className="block text-xs font-medium text-slate-700">
                Observaciones clínicas (opcional)
              </label>
              <textarea
                id="p-obs"
                rows={3}
                value={observacionesClinicas}
                onChange={(e) => setObservacionesClinicas(e.target.value)}
                placeholder="Antecedentes relevantes para el acompañamiento en arte terapia..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>
        </div>

        {/* Sticky / bottom actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[50px] rounded-xl border border-slate-200 bg-white px-6 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[50px] rounded-xl bg-teal-600 px-8 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-50"
          >
            {saving
              ? 'Guardando...'
              : initialData
                ? 'Guardar cambios'
                : 'Guardar participante'}
          </button>
        </div>
      </form>
    </section>
  );
};
