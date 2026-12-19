import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Fingerprint,
  Lock,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  SecurityConfig,
  disableBiometric,
  disablePinLock,
  enablePinLock,
  isBiometricAvailable,
  registerBiometric,
} from '../utils/security';
import { parseBackupJsonText } from '../utils/exportImport';
import { Participante, RegistroSesion } from '../types/clinical';
import { PWAInstallButton } from './PWAInstallButton';

interface SecurityBackupViewProps {
  securityConfig: SecurityConfig;
  participantesCount: number;
  registrosCount: number;
  onSecurityChange: (next: SecurityConfig) => void;
  onLockNow: () => void;
  onExportJson: () => void;
  onExportParticipantesCsv: () => void;
  onExportSesionesCsv: () => void;
  onImportBackup: (
    participantes: Participante[],
    registros: RegistroSesion[],
    mode: 'merge' | 'replace'
  ) => Promise<void>;
  onClearAll: () => Promise<void>;
  onRestoreSamples: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const SecurityBackupView: React.FC<SecurityBackupViewProps> = ({
  securityConfig,
  participantesCount,
  registrosCount,
  onSecurityChange,
  onLockNow,
  onExportJson,
  onExportParticipantesCsv,
  onExportSesionesCsv,
  onImportBackup,
  onClearAll,
  onRestoreSamples,
  onNotify,
}) => {
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [biometricSupported, setBiometricSupported] = useState(false);
  const [biometricMsg, setBiometricMsg] = useState('');

  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importError, setImportError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    void isBiometricAvailable().then(setBiometricSupported);
  }, []);

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4,6}$/.test(newPin)) {
      setPinError('El PIN debe tener entre 4 y 6 dígitos numéricos.');
      return;
    }
    if (newPin !== confirmPin) {
      setPinError('Los PIN ingresados no coinciden.');
      return;
    }
    setPinError('');
    const next = await enablePinLock(newPin);
    onSecurityChange(next);
    setNewPin('');
    setConfirmPin('');
    onNotify('Bloqueo clínico por PIN activado.');
  };

  const handleDisablePin = () => {
    const next = disablePinLock();
    onSecurityChange(next);
    setBiometricMsg('');
    onNotify('Bloqueo por PIN desactivado.');
  };

  const handleToggleBiometric = async () => {
    setBiometricMsg('');
    if (securityConfig.biometricEnabled) {
      const next = disableBiometric();
      onSecurityChange(next);
      onNotify('Desbloqueo biométrico desactivado.');
      return;
    }
    const res = await registerBiometric();
    setBiometricMsg(res.message);
    if (res.ok && res.config) {
      onSecurityChange(res.config);
      onNotify('Acceso biométrico habilitado.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      const parsed = parseBackupJsonText(text);
      if (!parsed.ok) {
        setImportError(parsed.error);
        return;
      }
      await onImportBackup(parsed.participantes, parsed.registrosSesiones, importMode);
      onNotify(
        `Respaldo importado: ${parsed.participantes.length} participantes y ${parsed.registrosSesiones.length} registros.`
      );
    } catch {
      setImportError('Ocurrió un error al importar el archivo de respaldo.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Seguridad clínica y respaldos locales
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Privacidad en dispositivo, acceso por PIN o biometría y exportación offline en JSON / CSV
          </p>
        </div>
        <PWAInstallButton />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Card 1: Clinical PIN & Biometric Lock */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Protección de acceso (PIN y Biometría)
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Estado actual:{' '}
                <span className="font-semibold text-slate-900">
                  {securityConfig.pinEnabled ? 'Protegido con PIN local' : 'Sin bloqueo al abrir'}
                </span>
              </p>
            </div>
            <ShieldCheck
              className={`h-6 w-6 shrink-0 ${
                securityConfig.pinEnabled ? 'text-teal-600' : 'text-slate-300'
              }`}
            />
          </div>

          <form onSubmit={handleSavePin} className="space-y-3">
            <div>
              <label htmlFor="pin-new" className="block text-xs font-medium text-slate-700">
                {securityConfig.pinEnabled ? 'Cambiar PIN (4 a 6 dígitos)' : 'Definir PIN clínico (4 a 6 dígitos)'}
              </label>
              <input
                id="pin-new"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-base tracking-widest text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pin-confirm" className="block text-xs font-medium text-slate-700">
                Confirmar PIN
              </label>
              <input
                id="pin-confirm"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-base tracking-widest text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>

            {pinError && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {pinError}
              </p>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-teal-600 px-4 text-sm font-semibold text-white hover:bg-teal-700 whitespace-nowrap"
              >
                {securityConfig.pinEnabled ? 'Actualizar PIN' : 'Activar bloqueo PIN'}
              </button>

              {securityConfig.pinEnabled && (
                <>
                  <button
                    type="button"
                    onClick={onLockNow}
                    className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Lock className="h-4 w-4" />
                    Bloquear
                  </button>
                  <button
                    type="button"
                    onClick={handleDisablePin}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-red-200 px-4 text-xs font-medium text-red-600 hover:bg-red-50 whitespace-nowrap"
                  >
                    Desactivar
                  </button>
                </>
              )}
            </div>
          </form>

          {/* Biometric row */}
          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Huella / Biometría del dispositivo
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {securityConfig.pinEnabled
                    ? biometricSupported
                      ? 'Disponible en este dispositivo como complemento al PIN.'
                      : 'Requiere un navegador compatible con autenticador biométrico local.'
                    : 'Activa primero un PIN para habilitar el desbloqueo biométrico.'}
                </p>
              </div>
              <button
                type="button"
                disabled={!securityConfig.pinEnabled}
                onClick={handleToggleBiometric}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors disabled:opacity-40 ${
                  securityConfig.biometricEnabled
                    ? 'border-teal-600 bg-teal-50 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Fingerprint className="h-4 w-4" />
                {securityConfig.biometricEnabled ? 'Desactivar' : 'Activar'}
              </button>
            </div>
            {biometricMsg && (
              <p className="mt-2 text-xs text-slate-600">{biometricMsg}</p>
            )}
          </div>
        </div>

        {/* Card 2: Export & Import Local Backups */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Respaldos y exportación offline
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
              Base local IndexedDB: {participantesCount} participantes · {registrosCount} sesiones documentadas
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onExportJson}
              className="flex min-h-[50px] w-full items-center justify-between rounded-xl bg-teal-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
            >
              <span className="inline-flex items-center gap-2">
                <Download className="h-4 w-4" />
                Exportar respaldo completo (JSON + obras)
              </span>
              <span className="font-mono text-xs opacity-90">.json</span>
            </button>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={onExportParticipantesCsv}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 hover:border-teal-300 hover:bg-teal-50/40"
              >
                <FileSpreadsheet className="h-4 w-4 text-teal-600" />
                Participantes (CSV)
              </button>
              <button
                type="button"
                onClick={onExportSesionesCsv}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 hover:border-amber-300 hover:bg-amber-50/40"
              >
                <FileSpreadsheet className="h-4 w-4 text-amber-600" />
                Sesiones jueves (CSV)
              </button>
            </div>
          </div>

          {/* Import JSON Backup */}
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <p className="text-xs font-semibold text-slate-900">
              Restaurar o importar respaldo JSON
            </p>
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`min-h-[38px] rounded-lg px-3 text-xs font-medium transition-colors ${
                  importMode === 'merge'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Combinar con existentes
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`min-h-[38px] rounded-lg px-3 text-xs font-medium transition-colors ${
                  importMode === 'replace'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Reemplazar base actual
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-800 hover:border-teal-300 hover:bg-teal-50/40"
            >
              <Upload className="h-4 w-4 text-teal-700" />
              Seleccionar archivo .json
            </button>

            {importError && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {importError}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Local Storage Maintenance */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Mantenimiento del almacenamiento local
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Todos los registros e imágenes permanecen exclusivamente en este dispositivo sin envío a servidores externos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                await onRestoreSamples();
                onNotify('Datos de ejemplo clínico restaurados.');
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Cargar ejemplos
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-200 px-3.5 text-xs font-medium text-red-600 hover:bg-red-50 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Vaciar base local
            </button>
          </div>
        </div>
      </div>

      {confirmClear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Vaciar base de datos local</h3>
            <p className="mt-2 text-sm text-slate-600">
              Se eliminarán todos los participantes y sesiones de jueves guardados en este dispositivo. Te recomendamos exportar un respaldo JSON primero.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[48px] rounded-xl border border-slate-200 px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onClearAll();
                  setConfirmClear(false);
                  onNotify('Base local vaciada correctamente.');
                }}
                className="min-h-[48px] rounded-xl bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Vaciar todo
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
