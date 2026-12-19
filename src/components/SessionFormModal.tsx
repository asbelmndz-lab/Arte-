import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  Minus,
  PenTool,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CanalExpresion,
  ExpresionCreativaPresencial,
  ExpresionCreativaVirtual,
  OPCIONES_EXPRESION_PRESENCIAL,
  OPCIONES_EXPRESION_VIRTUAL,
  Participante,
  RegistroSesion,
} from '../types/clinical';
import { RegistroInput } from '../hooks/useClinicalStore';
import {
  adjustToNearestThursday,
  formatClinicalDate,
  getNearestThursday,
  getWeekdayNameEs,
  isThursday,
} from '../utils/thursdayUtils';
import { compressImageFileToDataUrl } from '../utils/exportImport';
import { DrawingCanvasModal } from './DrawingCanvasModal';
import { CameraCaptureModal } from './CameraCaptureModal';

interface SessionFormModalProps {
  participantes: Participante[];
  preselectedParticipanteId?: string;
  initialRegistro?: RegistroSesion | null;
  onSave: (data: RegistroInput) => Promise<void>;
  onCancel: () => void;
}

interface NumberStepperProps {
  id: string;
  label: string;
  helper?: string;
  value: number;
  onChange: (next: number) => void;
}

const NumberStepper: React.FC<NumberStepperProps> = ({
  id,
  label,
  helper,
  value,
  onChange,
}) => {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-700">
        {label}
      </label>
      {helper && <p className="mt-0.5 text-[11px] text-slate-500">{helper}</p>}
      <div className="mt-1.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(1, value - 1))}
          aria-label={`Disminuir ${label}`}
          className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 active:scale-95"
        >
          <Minus className="h-4 w-4" />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={1}
          value={value}
          onChange={(e) => {
            const parsed = parseInt(e.target.value, 10);
            onChange(Number.isNaN(parsed) || parsed < 1 ? 1 : parsed);
          }}
          className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3 text-center font-mono text-base font-semibold text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          aria-label={`Aumentar ${label}`}
          className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 active:scale-95"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export const SessionFormModal: React.FC<SessionFormModalProps> = ({
  participantes,
  preselectedParticipanteId,
  initialRegistro,
  onSave,
  onCancel,
}) => {
  const defaultPacienteId =
    initialRegistro?.pacienteId ??
    preselectedParticipanteId ??
    participantes[0]?.id ??
    '';

  const defaultParticipant = participantes.find((p) => p.id === defaultPacienteId);
  const defaultCanal: CanalExpresion =
    initialRegistro?.canalExpresion ??
    (defaultParticipant?.modalidadParticipacion === '3. Pte. virtual'
      ? 'virtual'
      : 'presencial');

  const [pacienteId, setPacienteId] = useState(defaultPacienteId);
  const [fechaSesion, setFechaSesion] = useState(
    initialRegistro?.fechaSesion ?? getNearestThursday()
  );
  const [tituloObra, setTituloObra] = useState(initialRegistro?.tituloObra ?? '');
  const [canalExpresion, setCanalExpresion] = useState<CanalExpresion>(defaultCanal);
  const [expresionPresencial, setExpresionPresencial] =
    useState<ExpresionCreativaPresencial>(
      initialRegistro?.expresionCreativaPresencial ?? '1. Dibujo'
    );
  const [expresionVirtual, setExpresionVirtual] = useState<ExpresionCreativaVirtual>(
    initialRegistro?.expresionCreativaVirtual ?? '1. Dibujo en foto'
  );

  // Variables cuantitativas discretas (>= 1)
  const [sesiones, setSesiones] = useState(initialRegistro?.sesiones ?? 1);
  const [participaciones, setParticipaciones] = useState(
    initialRegistro?.participaciones ?? 1
  );
  const [modulo, setModulo] = useState(initialRegistro?.modulo ?? 1);
  const [ciclo, setCiclo] = useState(initialRegistro?.ciclo ?? 1);
  const [numeroParticipantes, setNumeroParticipantes] = useState(
    initialRegistro?.numeroParticipantes ?? Math.max(1, participantes.length)
  );
  const [registros, setRegistros] = useState(initialRegistro?.registros ?? 1);

  const [imagenUri, setImagenUri] = useState(initialRegistro?.imagenUri ?? '');
  const [notasSesion, setNotasSesion] = useState(initialRegistro?.notasSesion ?? '');

  const [showCanvas, setShowCanvas] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const esJueves = useMemo(() => isThursday(fechaSesion), [fechaSesion]);
  const juevesSugerido = useMemo(
    () => adjustToNearestThursday(fechaSesion),
    [fechaSesion]
  );

  const handleGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setImagenUri(dataUrl);
      setErrorMsg('');
    } catch {
      setErrorMsg('No se pudo procesar la imagen seleccionada de la galería.');
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pacienteId) {
      setErrorMsg('Selecciona un participante antes de guardar.');
      return;
    }
    if (!tituloObra.trim()) {
      setErrorMsg('El título de la obra o expresión creativa es obligatorio.');
      return;
    }
    if (!fechaSesion) {
      setErrorMsg('Selecciona la fecha de la sesión.');
      return;
    }

    setErrorMsg('');
    setSaving(true);
    try {
      await onSave({
        id: initialRegistro?.id,
        pacienteId,
        fechaSesion,
        tituloObra: tituloObra.trim(),
        canalExpresion,
        expresionCreativaPresencial:
          canalExpresion === 'presencial' ? expresionPresencial : undefined,
        expresionCreativaVirtual:
          canalExpresion === 'virtual' ? expresionVirtual : undefined,
        sesiones,
        participaciones,
        modulo,
        ciclo,
        numeroParticipantes,
        registros,
        imagenUri,
        notasSesion: notasSesion.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Volver"
          className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {initialRegistro
              ? 'Editar expresión de jueves'
              : 'Registrar sesión de jueves'}
          </h1>
          <p className="text-xs text-slate-500">
            Expresión creativa presencial o virtual · Hospital Hermanos Ameijeiras
          </p>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* 1. Participante, Fecha de Jueves y Título */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-900">
            01. Datos de la sesión semanal
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="s-paciente" className="block text-xs font-medium text-slate-700">
                Participante *
              </label>
              <select
                id="s-paciente"
                value={pacienteId}
                onChange={(e) => setPacienteId(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                {participantes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombreCompleto} ({p.tipoParticipante} · {p.numeroHistoriaClinica})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="s-fecha" className="block text-xs font-medium text-slate-700">
                Fecha de la sesión (sesiones de jueves) *
              </label>
              <input
                id="s-fecha"
                type="date"
                value={fechaSesion}
                onChange={(e) => setFechaSesion(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              <p className="mt-1 text-xs text-slate-500">
                Fecha seleccionada: <span className="font-medium text-slate-700">{formatClinicalDate(fechaSesion)}</span>
              </p>

              {/* Advertencia no bloqueante si no es jueves + botón rápido de ajuste */}
              {!esJueves && (
                <div
                  role="status"
                  className="mt-3 flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <div className="text-xs text-amber-900">
                      <p className="font-semibold">
                        La fecha elegida corresponde a un {getWeekdayNameEs(fechaSesion)}
                      </p>
                      <p className="mt-0.5 text-amber-800">
                        Las sesiones de arte terapia se realizan los jueves. Puedes guardar igualmente o ajustar al jueves cercano.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFechaSesion(juevesSugerido)}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-amber-600 px-4 text-xs font-semibold text-white hover:bg-amber-700 whitespace-nowrap"
                  >
                    Ajustar al jueves ({juevesSugerido})
                  </button>
                </div>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="s-titulo" className="block text-xs font-medium text-slate-700">
                Título de la obra / expresión *
              </label>
              <input
                id="s-titulo"
                type="text"
                value={tituloObra}
                onChange={(e) => setTituloObra(e.target.value)}
                placeholder="Ej. Horizonte sereno al amanecer"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>
        </div>

        {/* 2. Canal de expresión y clasificación dinámica */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              02. Canal y tipo de expresión creativa *
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Al alternar entre Presencial y Virtual se actualizan las categorías clínicas
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Canal de expresión">
            <button
              type="button"
              role="radio"
              aria-checked={canalExpresion === 'presencial'}
              onClick={() => setCanalExpresion('presencial')}
              className={`min-h-[52px] rounded-xl border px-4 text-sm font-semibold transition-colors ${
                canalExpresion === 'presencial'
                  ? 'border-teal-600 bg-teal-50 text-teal-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Presencial (en sala)
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={canalExpresion === 'virtual'}
              onClick={() => setCanalExpresion('virtual')}
              className={`min-h-[52px] rounded-xl border px-4 text-sm font-semibold transition-colors ${
                canalExpresion === 'virtual'
                  ? 'border-amber-600 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Virtual (remoto)
            </button>
          </div>

          {canalExpresion === 'presencial' ? (
            <div>
              <span className="block text-xs font-medium text-slate-700">
                Expresión creativa presencial *
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {OPCIONES_EXPRESION_PRESENCIAL.map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setExpresionPresencial(op)}
                    className={`min-h-[48px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      expresionPresencial === op
                        ? 'border-teal-600 bg-teal-50 text-teal-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <span className="block text-xs font-medium text-slate-700">
                Expresión creativa virtual *
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {OPCIONES_EXPRESION_VIRTUAL.map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setExpresionVirtual(op)}
                    className={`min-h-[48px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      expresionVirtual === op
                        ? 'border-amber-600 bg-amber-50 text-amber-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. Variables cuantitativas de la sesión (Ciclo inmediatamente debajo de Módulo) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              03. Variables cuantitativas de la sesión
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Indicadores discretos de operacionalización (valores enteros ≥ 1)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <NumberStepper
              id="s-sesiones"
              label="Sesiones *"
              helper="Número de sesión de arte terapia"
              value={sesiones}
              onChange={setSesiones}
            />
            <NumberStepper
              id="s-participaciones"
              label="Participaciones *"
              helper="Veces que participa el sujeto en este módulo"
              value={participaciones}
              onChange={setParticipaciones}
            />

            {/* Módulo y Ciclo apilados verticalmente para que Ciclo esté inmediatamente debajo de Módulo */}
            <div className="sm:col-span-2 space-y-4 rounded-xl border border-slate-200 bg-[#F4F7F9]/60 p-4">
              <NumberStepper
                id="s-modulo"
                label="Módulo *"
                helper="Unidad de aprendizaje o temática a desarrollar"
                value={modulo}
                onChange={setModulo}
              />
              <NumberStepper
                id="s-ciclo"
                label="Ciclo *"
                helper="Ciclo terapéutico correspondiente al módulo"
                value={ciclo}
                onChange={setCiclo}
              />
            </div>

            <NumberStepper
              id="s-num-part"
              label="Número de participantes *"
              helper="Total de participantes presentes en esa sesión"
              value={numeroParticipantes}
              onChange={setNumeroParticipantes}
            />
            <NumberStepper
              id="s-registros"
              label="Registros *"
              helper="Conjunto de expresiones recolectadas"
              value={registros}
              onChange={setRegistros}
            />
          </div>
        </div>

        {/* 4. Adjuntar obra (Cámara, Galería, Lienzo digital) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              04. Obra / evidencia visual (almacenamiento local)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Fotografía directa, selección desde galería o creación en lienzo táctil
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setShowCamera(true)}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 hover:border-teal-300 hover:bg-teal-50/60"
            >
              <Camera className="h-4 w-4 text-teal-700" />
              Tomar foto
            </button>

            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 hover:border-teal-300 hover:bg-teal-50/60"
            >
              <ImageIcon className="h-4 w-4 text-teal-700" />
              Elegir de galería
            </button>

            <button
              type="button"
              onClick={() => setShowCanvas(true)}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 text-sm font-semibold text-amber-900 hover:bg-amber-100"
            >
              <PenTool className="h-4 w-4 text-amber-700" />
              Dibujar en lienzo
            </button>
          </div>

          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleGalleryFile}
            className="hidden"
          />

          {imagenUri && (
            <div className="space-y-3 pt-2">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img
                  src={imagenUri}
                  alt="Vista previa de la obra adjunta"
                  referrerPolicy="no-referrer"
                  className="max-h-80 w-full object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCanvas(true)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  Editar en lienzo
                </button>
                <button
                  type="button"
                  onClick={() => setImagenUri('')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-200 px-3.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Quitar imagen
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 5. Notas clínicas de la sesión */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <label htmlFor="s-notas" className="block text-sm font-semibold text-slate-900">
            05. Notas clínicas sobre la expresión
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Observaciones terapéuticas, afectividad, simbolismo o verbalizaciones del participante
          </p>
          <textarea
            id="s-notas"
            rows={4}
            value={notasSesion}
            onChange={(e) => setNotasSesion(e.target.value)}
            placeholder="Describe el proceso expresivo, actitud durante el taller del jueves y comentarios del participante..."
            className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        {/* Submit Actions */}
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
            className="min-h-[50px] rounded-xl bg-amber-600 px-8 text-sm font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
          >
            {saving
              ? 'Guardando...'
              : initialRegistro
                ? 'Guardar cambios'
                : 'Guardar expresión de jueves'}
          </button>
        </div>
      </form>

      {showCanvas && (
        <DrawingCanvasModal
          initialImage={imagenUri || undefined}
          onSave={(dataUrl) => {
            setImagenUri(dataUrl);
            setShowCanvas(false);
          }}
          onClose={() => setShowCanvas(false)}
        />
      )}

      {showCamera && (
        <CameraCaptureModal
          onCapture={(dataUrl) => {
            setImagenUri(dataUrl);
            setShowCamera(false);
          }}
          onClose={() => setShowCamera(false)}
        />
      )}
    </section>
  );
};
