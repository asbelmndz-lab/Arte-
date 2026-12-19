import React, { useEffect, useState } from 'react';
import { Delete, Fingerprint, Lock } from 'lucide-react';
import { SecurityConfig, verifyBiometric, verifyPin } from '../utils/security';

interface PinLockScreenProps {
  config: SecurityConfig;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({ config, onUnlock }) => {
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [verifying, setVerifying] = useState(false);

  const attemptBiometric = async () => {
    setErrorMsg('');
    setVerifying(true);
    const ok = await verifyBiometric();
    setVerifying(false);
    if (ok) {
      onUnlock();
    } else {
      setErrorMsg('No se pudo validar la biometría. Ingresa tu PIN clínico.');
    }
  };

  useEffect(() => {
    if (config.biometricEnabled) {
      void attemptBiometric();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDigit = (digit: string) => {
    if (verifying || pin.length >= 6) return;
    setErrorMsg('');
    setPin((prev) => prev + digit);
  };

  const handleBackspace = () => {
    if (verifying) return;
    setErrorMsg('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (pin.length < 4 || verifying) return;
    setVerifying(true);
    const valid = await verifyPin(pin);
    setVerifying(false);
    if (valid) {
      setPin('');
      onUnlock();
    } else {
      setPin('');
      setErrorMsg('PIN incorrecto. Verifica e intenta nuevamente.');
    }
  };

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F4F7F9] px-4 py-8">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
            Arte Terapia · HHA
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Acceso protegido a registros psiquiátricos locales
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <div className="flex items-center justify-center gap-3" aria-label="Indicador de PIN">
            {[0, 1, 2, 3, 4, 5].map((index) => {
              const filled = index < pin.length;
              return (
                <div
                  key={index}
                  className={`h-3.5 w-3.5 rounded-full transition-colors ${
                    filled
                      ? 'bg-teal-600'
                      : index < 4
                        ? 'border-2 border-slate-300 bg-white'
                        : 'border border-dashed border-slate-200 bg-slate-50'
                  }`}
                />
              );
            })}
          </div>

          {errorMsg ? (
            <p className="mt-4 text-center text-xs font-medium text-red-600" role="alert">
              {errorMsg}
            </p>
          ) : (
            <p className="mt-4 text-center text-xs text-slate-500">
              Ingresa tu PIN de 4 a 6 dígitos
            </p>
          )}

          <div className="mt-5 grid grid-cols-3 gap-3">
            {digits.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="flex min-h-[56px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/70 font-mono text-xl font-semibold text-slate-900 tabular-nums transition-colors hover:border-teal-300 hover:bg-teal-50/60 active:scale-95"
              >
                {digit}
              </button>
            ))}

            {config.biometricEnabled ? (
              <button
                type="button"
                onClick={attemptBiometric}
                disabled={verifying}
                aria-label="Desbloquear con biometría"
                className="flex min-h-[56px] items-center justify-center rounded-2xl border border-teal-200 bg-teal-50 text-teal-700 transition-colors hover:bg-teal-100 active:scale-95"
              >
                <Fingerprint className="h-6 w-6" />
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="flex min-h-[56px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/70 font-mono text-xl font-semibold text-slate-900 tabular-nums transition-colors hover:border-teal-300 hover:bg-teal-50/60 active:scale-95"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Borrar dígito"
              className="flex min-h-[56px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 active:scale-95"
            >
              <Delete className="h-5 w-5" />
            </button>
          </div>

          <button
            type="submit"
            disabled={pin.length < 4 || verifying}
            className="mt-5 flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-teal-600 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {verifying ? 'Verificando...' : 'Desbloquear'}
          </button>
        </form>
      </div>
    </div>
  );
};
